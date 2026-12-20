const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'change-my-mind',
    description: 'Change My Mind meme format',
    category: 'Meme',
    async run(client, message, args) {
        if (!args.length) return message.reply('Vui lòng nhập chủ đề!');
        const topic = args.join(' ');
        
        const embed = new EmbedBuilder()
            .setTitle('☕ Change My Mind')
            .setDescription(`**${topic}**\n\n*Change my mind.*`)
            .setColor('Blue');

        await message.reply({ embeds: [embed] });
    }
};
