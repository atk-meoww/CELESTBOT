const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('caption')
        .setDescription('Thêm caption trên và dưới')
        .addStringOption(option => option.setName('top').setDescription('Caption trên').setRequired(true))
        .addStringOption(option => option.setName('bottom').setDescription('Caption dưới').setRequired(true)),
    async execute(interaction) {
        const top = interaction.options.getString('top');
        const bottom = interaction.options.getString('bottom');
        
        const embed = new EmbedBuilder()
            .setTitle(top.toUpperCase())
            .setDescription(`\n\n\n**${bottom.toUpperCase()}**`)
            .setColor('Random');

        await interaction.reply({ embeds: [embed] });
    }
};