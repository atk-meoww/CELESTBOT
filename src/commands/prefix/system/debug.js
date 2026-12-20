const { EmbedBuilder, version } = require('discord.js');

module.exports = {
    name: 'debug',
    description: 'Hiển thị thông tin debug của bot',
    category: 'System',
    async run(client, message, args) {
        const memory = process.memoryUsage();
        
        const embed = new EmbedBuilder()
            .setTitle('Debug Info')
            .setColor('DarkButNotBlack')
            .addFields(
                { name: 'Node.js', value: process.version, inline: true },
                { name: 'Discord.js', value: `v${version}`, inline: true },
                { name: 'Guilds', value: `${client.guilds.cache.size}`, inline: true },
                { name: 'Users (Cache)', value: `${client.users.cache.size}`, inline: true },
                { name: 'Commands Loaded', value: `${client.commands ? client.commands.size : 0}`, inline: true },
                { name: 'Memory', value: `${(memory.rss / 1024 / 1024).toFixed(2)} MB`, inline: true }
            )
            .setTimestamp();
            
        await message.reply({ embeds: [embed] });
    }
};