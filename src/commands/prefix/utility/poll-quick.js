const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'poll-quick',
    description: 'Tạo bình chọn nhanh',
    category: 'Utility',
    async run(client, message, args) {
        const q = args.join(' ');
        if (!q) return message.reply('Vui lòng nhập câu hỏi.');
        const embed = new EmbedBuilder().setTitle('Bình chọn').setDescription(q).setColor('Blurple');
        const msg = await message.reply({ embeds: [embed] });
        await msg.react('👍');
        await msg.react('👎');
    }
};