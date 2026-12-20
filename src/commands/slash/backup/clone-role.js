const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('clone-role')
        .setDescription('Clone role')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const embed = new EmbedBuilder().setTitle('clone-role').setDescription('Tính năng clone-role đang được hoàn thiện.').setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
