const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('dropdown-role')
        .setDescription('Role dropdown')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const embed = new EmbedBuilder().setTitle('dropdown-role').setDescription('Tính năng dropdown-role đang được hoàn thiện.').setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
