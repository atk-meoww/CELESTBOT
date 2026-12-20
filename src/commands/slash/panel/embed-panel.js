const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('embed-panel')
        .setDescription('Tạo embed custom')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const embed = new EmbedBuilder().setTitle('embed-panel').setDescription('Tính năng embed-panel đang được hoàn thiện.').setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
