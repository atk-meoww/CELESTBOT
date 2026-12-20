const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('button-role')
        .setDescription('Tạo panel nhận role bằng button')
        .addRoleOption(option => option.setName('role').setDescription('Role để nhận').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
    async execute(interaction) {
        const role = interaction.options.getRole('role');
        const embed = new EmbedBuilder().setTitle('Nhận Role').setDescription('Click nút bên dưới để nhận role ' + role.name).setColor('Green');
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('role_' + role.id).setLabel('Nhận ' + role.name).setStyle(ButtonStyle.Primary)
        );
        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
