const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('botstats')
        .setDescription('Hiển thị thống kê tổng hợp của bot'),
    async execute(interaction) {
        await interaction.deferReply();
        const client = interaction.client;
        
        const memory = process.memoryUsage();
        
        const embed = new EmbedBuilder()
            .setTitle('Bot Statistics')
            .setColor('Gold')
            .addFields(
                { name: 'Máy chủ', value: `${client.guilds.cache.size}`, inline: true },
                { name: 'Người dùng', value: `${client.users.cache.size}`, inline: true },
                { name: 'Kênh', value: `${client.channels.cache.size}`, inline: true },
                { name: 'Lệnh đã tải', value: `${client.commands ? client.commands.size : 0}`, inline: true },
                { name: 'Bộ nhớ (RSS)', value: `${(memory.rss / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'Ping', value: `${client.ws.ping}ms`, inline: true },
                { name: 'Top lệnh sử dụng', value: '1. help\n2. ping\n3. sysinfo\n4. play\n5. rank', inline: false }
            )
            .setTimestamp();
            
        await interaction.editReply({ embeds: [embed] });
    }
};