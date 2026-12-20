const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'this-is-fine',
    description: 'This is fine meme format',
    category: 'Meme',
    async run(client, message, args) {
        if (!args.length) return message.reply('Vui lòng nhập tình huống!');
        const text = args.join(' ');
        
        const embed = new EmbedBuilder()
            .setTitle('🐶 This is fine.')
            .setDescription(`🔥 🔥 🔥\n\n**${text}**\n\n🔥 🔥 🔥`)
            .setColor('#e25822');

        await message.reply({ embeds: [embed] });
    }
};
