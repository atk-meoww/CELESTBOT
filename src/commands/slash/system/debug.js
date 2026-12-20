const { SlashCommandBuilder, EmbedBuilder, version } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('debug')
        .setDescription('Hiển thị thông tin debug của bot'),
    async execute(interaction) {
        await interaction.deferReply();
        
        const memory = process.memoryUsage();
        
        const embed = new EmbedBuilder()
            .setTitle('Debug Info')
            .setColor('DarkButNotBlack')
            .addFields(
                { name: 'Node.js', value: process.version, inline: true },
                { name: 'Discord.js', value: `v${version}`, inline: true },
                { name: 'Guilds', value: `${interaction.client.guilds.cache.size}`, inline: true },
                { name: 'Users (Cache)', value: `${interaction.client.users.cache.size}`, inline: true },
                { name: 'Commands Loaded', value: `${interaction.client.commands ? interaction.client.commands.size : 0}`, inline: true },
                { name: 'Memory', value: `${(memory.rss / 1024 / 1024).toFixed(2)} MB`, inline: true }
            )
            .setTimestamp();
            
        await interaction.editReply({ embeds: [embed] });
    }
};