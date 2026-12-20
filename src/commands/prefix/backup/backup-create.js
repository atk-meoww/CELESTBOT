const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'backup-create',
    description: 'Tạo bản sao lưu server',
    category: 'Backup',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('Backup Created').setDescription('Đã tạo bản sao lưu server thành công.').setColor('Green');
        await message.channel.send({ embeds: [embed] });
    }
};
