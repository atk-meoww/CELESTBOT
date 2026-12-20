const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'color',
    description: 'Xem thông tin mã màu hex',
    category: 'Utility',
    async run(client, message, args) {
        let hex = (args[0] || '').replace('#', '');
        if (!/^[0-9A-F]{6}$/i.test(hex)) return message.reply('Mã hex không hợp lệ.');
        const embed = new EmbedBuilder().setTitle(`Màu: #${hex}`).setColor(`#${hex}`).setImage(`https://singlecolorimage.com/get/${hex}/200x100`);
        await message.reply({ embeds: [embed] });
    }
};