const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'panel-edit',
    description: 'Sửa panel',
    category: 'panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('panel-edit').setDescription('Tính năng panel-edit đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
