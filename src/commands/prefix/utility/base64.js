const { EmbedBuilder } = require('discord.js');
module.exports = {
    name: 'base64',
    description: 'Mã hóa/Giải mã Base64',
    category: 'Utility',
    async run(client, message, args) {
        const action = args[0];
        const text = args.slice(1).join(' ');
        if (!['encode', 'decode'].includes(action) || !text) return message.reply('Cú pháp: base64 encode/decode <văn bản>');
        const result = action === 'encode' ? Buffer.from(text).toString('base64') : Buffer.from(text, 'base64').toString('utf8');
        await message.reply({ embeds: [new EmbedBuilder().setTitle(`Base64 ${action}`).setDescription(result).setColor('Random')] });
    }
};