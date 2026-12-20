const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('auditlog')
        .setDescription('Xem 10 hành động gần nhất trong Audit Log')
        .setDefaultMemberPermissions(PermissionFlagsBits.ViewAuditLog),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const auditLogs = await interaction.guild.fetchAuditLogs({ limit: 10 });
            const entries = auditLogs.entries.map(e => {
                return `**${e.action}** bởi <@${e.executorId}> ${e.targetId ? `trên ${e.targetId}` : ''} - <t:${Math.floor(e.createdTimestamp / 1000)}:R>`;
            }).join('\n');
            
            const embed = new EmbedBuilder()
                .setTitle('Audit Log Gần Nhất')
                .setDescription(entries || 'Không có dữ liệu.')
                .setColor('Blue');
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('Không thể lấy audit log (thiếu quyền).');
        }
    }
};
