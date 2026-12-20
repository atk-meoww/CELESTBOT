const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('uptime')
        .setDescription('Hiển thị uptime của bot và thông tin bộ nhớ'),
    async execute(interaction) {
        await interaction.deferReply();
        
        let totalSeconds = (interaction.client.uptime / 1000);
        let days = Math.floor(totalSeconds / 86400);
        totalSeconds %= 86400;
        let hours = Math.floor(totalSeconds / 3600);
        totalSeconds %= 3600;
        let minutes = Math.floor(totalSeconds / 60);
        let seconds = Math.floor(totalSeconds % 60);

        const memory = process.memoryUsage();
        
        const embed = new EmbedBuilder()
            .setTitle('Bot Uptime')
            .setColor('Random')
            .addFields(
                { name: 'Uptime', value: `${days} ngày, ${hours} giờ, ${minutes} phút, ${seconds} giây`, inline: false },
                { name: 'RSS', value: `${(memory.rss / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'Heap Total', value: `${(memory.heapTotal / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'Heap Used', value: `${(memory.heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true }
            )
            .setTimestamp();
            
        await interaction.editReply({ embeds: [embed] });
    }
};