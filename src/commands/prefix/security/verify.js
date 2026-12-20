const { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    name: 'verify',
    description: 'Tạo panel xác minh',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const role = message.mentions.roles.first();
        if (!role) return message.reply('Vui lòng tag role.');
        
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`verify_${role.id}`)
                    .setLabel('Xác minh')
                    .setStyle(ButtonStyle.Success)
            );
        
        const embed = new EmbedBuilder()
            .setTitle('Xác minh thành viên')
            .setDescription('Nhấn vào nút bên dưới để xác minh và nhận quyền truy cập server.')
            .setColor('Green');

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete();
    }
};
