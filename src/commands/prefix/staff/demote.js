'use strict';
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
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
    description: 'Gỡ chức vụ Staff (Thu hồi Role, Đổi Tên, Xóa Rank Server)',
    async execute(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return message.reply('❌ Bạn không có quyền sử dụng lệnh này.');
        }

        const target = message.mentions.users.first();
        if (!target) {
            return message.reply('❌ Cú pháp: `!demote <@user> [lý do]`');
        }

        const reason = args.slice(1).join(' ') || 'Không có lý do';
        const member = await message.guild.members.fetch(target.id).catch(() => null);

        if (!member) return message.reply('❌ Không tìm thấy thành viên này trong server!');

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

        let record = await StaffRecord.findOne({ where: { guildId: message.guild.id, userId: target.id } });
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
                { name: '👑 Thực hiện bởi', value: `<@${message.author.id}>`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'Hệ thống quản lý Staff' });

        await message.reply({ embeds: [embed] });
        await sendLog(client, embed);

        const DEMOTE_CHANNEL_ID = '1445796265941274695';
        const demoteChannel = client.channels.cache.get(DEMOTE_CHANNEL_ID);
        if (demoteChannel) {
            await demoteChannel.send(`Demote <@${target.id}> ----> Bị cách chức. Lệnh bởi <@${message.author.id}>`);
        }
    }
};
