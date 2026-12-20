const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'backup-info',
    description: 'Thông tin backup',
    category: 'backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('backup-info').setDescription('Tính năng backup-info đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
