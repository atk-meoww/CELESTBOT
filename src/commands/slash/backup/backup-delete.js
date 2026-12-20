const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('backup-delete')
        .setDescription('Xóa backup')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const embed = new EmbedBuilder().setTitle('backup-delete').setDescription('Tính năng backup-delete đang được hoàn thiện.').setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
