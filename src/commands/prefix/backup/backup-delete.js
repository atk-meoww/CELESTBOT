const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'backup-delete',
    description: 'Xóa backup',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('backup-delete').setDescription('Tính năng backup-delete đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
