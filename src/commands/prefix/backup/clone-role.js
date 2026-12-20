const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'clone-role',
    description: 'Clone role',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('clone-role').setDescription('Tính năng clone-role đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
