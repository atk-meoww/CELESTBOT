const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'drake',
    description: 'Drake meme format',
    category: 'Meme',
    async run(client, message, args) {
        const text = args.join(' ');
        const parts = text.split('|');
        if (parts.length < 2) return message.reply('Sử dụng dấu `|` để phân tách 2 phần. VD: drake điều không thích | điều thích');

        const nah = parts[0].trim();
        const yeah = parts[1].trim();

        const embed = new EmbedBuilder()
            .setTitle('Drake Meme')
            .addFields(
                { name: '✋ Nah', value: nah },
                { name: '👉 Yeah', value: yeah }
            )
            .setColor('Orange');

        await message.reply({ embeds: [embed] });
    }
};
