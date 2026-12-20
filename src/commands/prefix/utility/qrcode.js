const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'qrcode',
    description: 'Tạo mã QR',
    category: 'Utility',
    async run(client, message, args) {
        const text = args.join(' ');
        if (!text) return message.reply('Vui lòng nhập văn bản hoặc URL.');
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(text)}`;
        const embed = new EmbedBuilder().setTitle('Mã QR').setImage(url).setColor('White');
        await message.reply({ embeds: [embed] });
    }
};