const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'caption',
    description: 'Thêm caption trên và dưới',
    category: 'Meme',
    async run(client, message, args) {
        const text = args.join(' ');
        const parts = text.split('|');
        if (parts.length < 2) return message.reply('Sử dụng dấu `|` để phân tách caption trên và dưới. VD: caption top text | bottom text');

        const top = parts[0].trim();
        const bottom = parts[1].trim();

        const embed = new EmbedBuilder()
            .setTitle(top.toUpperCase())
            .setDescription(`\n\n\n**${bottom.toUpperCase()}**`)
            .setColor('Random');

        await message.reply({ embeds: [embed] });
    }
};
