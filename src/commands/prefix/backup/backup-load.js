const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'backup-load',
    description: 'Load backup',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('backup-load').setDescription('Tính năng backup-load đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
