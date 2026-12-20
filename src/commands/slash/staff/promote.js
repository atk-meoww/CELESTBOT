'use strict';
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');
const { sendLog } = require('../../../handlers/utils');

const ROLE_HIERARCHY = ['Thử Việc', 'Staff', 'Mod', 'Senior Mod', 'Admin', 'Manager'];

module.exports = {
    name: 'promote',
    category: 'Staff',
    data: new SlashCommandBuilder()
        .setName('promote')
        .setDescription('Thăng chức nhân viên lên cấp bậc tiếp theo')
        .addUserOption(option => option.setName('user').setDescription('Nhân viên cần thăng chức').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Lý do thăng chức').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    async execute(interaction, args, client) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason') || 'Không có lý do';
            const member = await interaction.guild.members.fetch(target.id).catch(() => null);

            if (!member) return interaction.editReply({ content: '❌ Không tìm thấy thành viên này trong server!' });

            let record = await StaffRecord.findOne({ where: { guildId: interaction.guild.id, userId: target.id } });

            if (!record) {
                return interaction.editReply({ content: `❌ <@${target.id}> chưa có hồ sơ nhân viên! Hãy dùng \`/hire\` trước.` });
            }

            const currentRole = record.role || 'Staff';
            const currentIndex = ROLE_HIERARCHY.indexOf(currentRole);

            if (currentIndex === -1) {
                return interaction.editReply({ content: `❌ Chức vụ hiện tại \`${currentRole}\` không nằm trong hệ thống cấp bậc!` });
            }

            if (currentIndex >= ROLE_HIERARCHY.length - 1) {
                return interaction.editReply({ content: `❌ <@${target.id}> đã ở cấp bậc cao nhất (**${currentRole}**), không thể thăng chức thêm!` });
            }

            const newRole = ROLE_HIERARCHY[currentIndex + 1];
            await record.update({ role: newRole });

            const embed = new EmbedBuilder()
                .setColor('#2ECC71')
                .setTitle('⬆️ Thăng Chức Nhân Viên')
                .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Nhân viên', value: `<@${target.id}>`, inline: true },
                    { name: '📊 Trước', value: `\`${currentRole}\``, inline: true },
                    { name: '📊 Sau', value: `\`${newRole}\``, inline: true },
                    { name: '📝 Lý do', value: reason, inline: false },
                    { name: '👑 Bởi', value: `<@${interaction.user.id}>`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            await interaction.editReply({ embeds: [embed] });
            await sendLog(client, embed);
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: '❌ Đã xảy ra lỗi khi thực thi lệnh.' });
        }
    }
};
