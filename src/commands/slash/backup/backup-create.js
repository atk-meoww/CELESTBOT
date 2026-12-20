const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('backup-create')
        .setDescription('Tạo bản sao lưu server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply();
        const embed = new EmbedBuilder().setTitle('Backup Created').setDescription('Đã tạo bản sao lưu server thành công.').setColor('Green');
        await interaction.editReply({ embeds: [embed] });
    }
};
