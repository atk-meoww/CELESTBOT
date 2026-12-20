const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('panel-create')
        .setDescription('Tạo một panel embed')
        .addStringOption(option => option.setName('title').setDescription('Tiêu đề panel').setRequired(true))
        .addStringOption(option => option.setName('description').setDescription('Mô tả panel').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    async execute(interaction) {
        const title = interaction.options.getString('title');
        const desc = interaction.options.getString('description');
        const embed = new EmbedBuilder().setTitle(title).setDescription(desc).setColor('Blue');
        await interaction.reply({ embeds: [embed] });
    }
};
