const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('panel-list')
        .setDescription('Danh sách panel')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const embed = new EmbedBuilder().setTitle('panel-list').setDescription('Tính năng panel-list đang được hoàn thiện.').setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
