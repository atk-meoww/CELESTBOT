const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('changelog')
        .setDescription('Hiển thị lịch sử thay đổi (Changelog)'),
    async execute(interaction) {
        const logs = [
            { version: 'v1.5.0', date: '29/07/2026', changes: '- Cập nhật hệ thống lệnh\n- Cải thiện hiệu suất\n- Sửa lỗi DB' },
            { version: 'v1.4.2', date: '15/07/2026', changes: '- Thêm lệnh bảo trì\n- Tối ưu bộ nhớ' }
        ];
        
        const embed = new EmbedBuilder()
            .setTitle('Lịch sử thay đổi (Changelog)')
            .setColor('Orange');
            
        logs.forEach(log => {
            embed.addFields({ name: `${log.version} - ${log.date}`, value: log.changes });
        });
        
        await interaction.reply({ embeds: [embed] });
    }
};