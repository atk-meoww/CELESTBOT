const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('dictionary')
        .setDescription('Tra từ điển cơ bản')
        .addStringOption(option => option.setName('word').setDescription('Từ cần tra').setRequired(true)),
    async execute(interaction) {
        const word = interaction.options.getString('word');
        const embed = new EmbedBuilder().setTitle(`Tra từ: ${word}`).setDescription('Ý nghĩa: (Hardcoded) Một từ thú vị.').addFields({name: 'Ví dụ', value: `Đây là ví dụ cho ${word}.`}).setColor('Green');
        await interaction.reply({ embeds: [embed] });
    }
};