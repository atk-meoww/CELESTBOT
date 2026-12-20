const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'auditlog',
    description: 'Xem 10 hành động gần nhất trong Audit Log',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.ViewAuditLog)) return message.reply('Bạn không có quyền.');
        try {
            const auditLogs = await message.guild.fetchAuditLogs({ limit: 10 });
            const entries = auditLogs.entries.map(e => {
                return `**${e.action}** bởi <@${e.executorId}> ${e.targetId ? `trên ${e.targetId}` : ''} - <t:${Math.floor(e.createdTimestamp / 1000)}:R>`;
            }).join('\n');
            
            const embed = new EmbedBuilder()
                .setTitle('Audit Log Gần Nhất')
                .setDescription(entries || 'Không có dữ liệu.')
                .setColor('Blue');
            
            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('Không thể lấy audit log (thiếu quyền).');
        }
    }
};
