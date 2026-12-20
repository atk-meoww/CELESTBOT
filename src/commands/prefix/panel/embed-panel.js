const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'embed-panel',
    description: 'Tạo embed custom',
    category: 'panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Không có quyền.');
        const embed = new EmbedBuilder().setTitle('embed-panel').setDescription('Tính năng embed-panel đang được hoàn thiện.').setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
