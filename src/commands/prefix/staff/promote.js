'use strict';
const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');
const { sendLog } = require('../../../handlers/utils');

const ROLE_HIERARCHY = ['Thử Việc', 'Staff', 'Mod', 'Senior Mod', 'Admin', 'Manager'];

module.exports = {
    name: 'promote',
    description: 'Thăng chức nhân viên',
    category: 'Staff',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
            return message.reply('❌ Bạn không có quyền Manage Guild để dùng lệnh này!');
        }

        const target = message.mentions.users.first();
        if (!target) {
            return message.reply('❌ Cú pháp: `!promote <@user> [lý do]`');
        }

        const reason = args.slice(1).join(' ') || 'Không có lý do';

        try {
            let record = await StaffRecord.findOne({ where: { guildId: message.guild.id, userId: target.id } });

            if (!record) {
                return message.reply(`❌ <@${target.id}> chưa có hồ sơ nhân viên! Hãy dùng \`!hire\` trước.`);
            }

            const currentRole = record.role || 'Staff';
            const currentIndex = ROLE_HIERARCHY.indexOf(currentRole);

            if (currentIndex === -1) {
                return message.reply(`❌ Chức vụ hiện tại \`${currentRole}\` không nằm trong hệ thống cấp bậc!`);
            }

            if (currentIndex >= ROLE_HIERARCHY.length - 1) {
                return message.reply(`❌ <@${target.id}> đã ở cấp bậc cao nhất (**${currentRole}**), không thể thăng chức thêm!`);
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
                    { name: '👑 Bởi', value: `<@${message.author.id}>`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            await message.reply({ embeds: [embed] });
            await sendLog(client, embed);
        } catch (error) {
            console.error(error);
            await message.reply('❌ Đã xảy ra lỗi khi thực thi lệnh.');
        }
    }
};
