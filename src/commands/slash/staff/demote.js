'use strict';
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');
const { sendLog } = require('../../../handlers/utils');
const { executeConsoleCommand } = require('../../../utils/stelaApi');

const STAFF_ROLES = [
    '1445799338700836864',
    '1445797126897664010',
    '1445794942759866550',
    '1445797855037227131'
];

module.exports = {
    name: 'demote',
    category: 'Staff',
    data: new SlashCommandBuilder()
        .setName('demote')
        .setDescription('Gỡ chức vụ Staff (Thu hồi Role, Đổi Tên, Xóa Rank Server)')
        .addUserOption(option => option.setName('user').setDescription('Nhân viên cần giáng chức').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Lý do giáng chức').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    async execute(interaction, args, client) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason') || 'Không có lý do';
            const member = await interaction.guild.members.fetch(target.id).catch(() => null);

            if (!member) return interaction.editReply({ content: '❌ Không tìm thấy thành viên này trong server!' });

            const rolesToRemove = STAFF_ROLES.filter(id => member.roles.cache.has(id));
            if (rolesToRemove.length > 0) {
                await member.roles.remove(rolesToRemove).catch(e => console.error('Cannot remove roles', e));
            }

            let ign = member.displayName;
            if (ign.includes('|')) {
                const parts = ign.split('|');
                ign = parts[parts.length - 1].trim();
            }
            await member.setNickname(ign).catch(e => console.error('Cannot rename member', e));

            const cmd = `lp user ${ign} parent set default`;
            await executeConsoleCommand(cmd).catch(e => console.error('Console Command failed', e));

            let record = await StaffRecord.findOne({ where: { guildId: interaction.guild.id, userId: target.id } });
            if (record) {
                await record.update({ role: 'Thử Việc' });
            }

            const embed = new EmbedBuilder()
                .setColor('#E74C3C')
                .setTitle('⬇️ Đã Gỡ Chức Vụ Nhân Viên')
                .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Nhân viên', value: `<@${target.id}>`, inline: true },
                    { name: '🎮 Tên IGN', value: `\`${ign}\``, inline: true },
                    { name: '📝 Lý do', value: reason, inline: false },
                    { name: '👑 Thực hiện bởi', value: `<@${interaction.user.id}>`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Hệ thống quản lý Staff' });

            await interaction.editReply({ embeds: [embed] });
            await sendLog(client, embed);

            const DEMOTE_CHANNEL_ID = '1445796265941274695';
            const demoteChannel = client.channels.cache.get(DEMOTE_CHANNEL_ID);
            if (demoteChannel) {
                await demoteChannel.send(`Demote <@${target.id}> ----> Bị cách chức. Lệnh bởi <@${interaction.user.id}>`);
            }
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: '❌ Đã xảy ra lỗi khi thực thi lệnh.' });
        }
    }
};
