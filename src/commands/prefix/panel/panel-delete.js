const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'panel-delete',
    description: 'Xóa panel',
    category: 'panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('panel-delete').setDescription('Tính năng panel-delete đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
