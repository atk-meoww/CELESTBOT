const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'dropdown-role',
    description: 'Role dropdown',
    category: 'panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('dropdown-role').setDescription('Tính năng dropdown-role đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
