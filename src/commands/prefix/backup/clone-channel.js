const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'clone-channel',
    description: 'Clone channel',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('clone-channel').setDescription('Tính năng clone-channel đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
