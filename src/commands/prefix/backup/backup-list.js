const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'backup-list',
    description: 'Danh sách backup',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('backup-list').setDescription('Tính năng backup-list đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
