const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Tạo panel xác minh')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addRoleOption(opt => opt.setName('role').setDescription('Role sẽ nhận').setRequired(true)),
    async execute(interaction) {
        const role = interaction.options.getRole('role');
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

        await interaction.channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: 'Đã tạo panel xác minh!', ephemeral: true });
    }
};
