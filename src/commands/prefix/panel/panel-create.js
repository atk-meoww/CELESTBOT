const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'panel-create',
    description: 'Tạo một panel embed',
    category: 'Panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return message.reply('Không có quyền.');
        const title = args[0] || 'Panel';
        const desc = args.slice(1).join(' ') || 'Mô tả';
        const embed = new EmbedBuilder().setTitle(title).setDescription(desc).setColor('Blue');
        await message.channel.send({ embeds: [embed] });
    }
};
