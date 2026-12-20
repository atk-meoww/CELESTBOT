const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'math-convert',
    description: 'Chuyển đổi đơn vị (km -> dặm)',
    category: 'Utility',
    async run(client, message, args) {
        const km = parseFloat(args[0]);
        if (isNaN(km)) return message.reply('Nhập số km.');
        const miles = km * 0.621371;
        await message.reply({ embeds: [new EmbedBuilder().setTitle('Chuyển đổi').setDescription(`${km} km = ${miles.toFixed(2)} dặm`).setColor('Aqua')] });
    }
};