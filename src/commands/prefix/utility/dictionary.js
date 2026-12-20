const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'dictionary',
    description: 'Tra từ điển cơ bản',
    category: 'Utility',
    async run(client, message, args) {
        const word = args[0];
        if (!word) return message.reply('Vui lòng nhập từ cần tra.');
        const embed = new EmbedBuilder().setTitle(`Tra từ: ${word}`).setDescription('Ý nghĩa: (Hardcoded) Một từ thú vị.').addFields({name: 'Ví dụ', value: `Đây là ví dụ cho ${word}.`}).setColor('Green');
        await message.reply({ embeds: [embed] });
    }
};