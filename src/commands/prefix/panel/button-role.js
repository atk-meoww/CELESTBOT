const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
module.exports = {
    name: 'button-role',
    description: 'Tạo panel nhận role bằng button',
    category: 'Panel',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) return message.reply('Không có quyền.');
        const role = message.mentions.roles.first();
        if (!role) return message.reply('Vui lòng tag một role.');
        const embed = new EmbedBuilder().setTitle('Nhận Role').setDescription('Click nút bên dưới để nhận role ' + role.name).setColor('Green');
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('role_' + role.id).setLabel('Nhận ' + role.name).setStyle(ButtonStyle.Primary)
        );
        await message.channel.send({ embeds: [embed], components: [row] });
    }
};
