const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('math-convert')
        .setDescription('Chuyển đổi đơn vị (km -> dặm)')
        .addNumberOption(option => option.setName('km').setDescription('Số Km').setRequired(true)),
    async execute(interaction) {
        const km = interaction.options.getNumber('km');
        const miles = km * 0.621371;
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('Chuyển đổi').setDescription(`${km} km = ${miles.toFixed(2)} dặm`).setColor('Aqua')] });
    }
};