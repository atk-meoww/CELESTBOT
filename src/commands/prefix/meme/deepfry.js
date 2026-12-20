const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'deepfry',
    description: 'Tạo một meme deepfry bằng văn bản',
    category: 'Meme',
    async run(client, message, args) {
        if (!args.length) return message.reply('Vui lòng nhập nội dung!');
        
        let text = args.join(' ');
        text = text.toUpperCase().split(' ').map(word => `${word} 🅱️`).join(' ');
        text = `🔥💯 ${text} 💯🔥 😂👌`;

        const embed = new EmbedBuilder()
            .setDescription(`**${text}**`)
            .setColor('#ff0000');

        await message.reply({ embeds: [embed] });
    }
};
