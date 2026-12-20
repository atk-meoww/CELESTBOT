const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('this-is-fine')
        .setDescription('This is fine meme format')
        .addStringOption(option => option.setName('situation').setDescription('Tình huống').setRequired(true)),
    async execute(interaction) {
        const text = interaction.options.getString('situation');
        
        const embed = new EmbedBuilder()
            .setTitle('🐶 This is fine.')
            .setDescription(`🔥 🔥 🔥\n\n**${text}**\n\n🔥 🔥 🔥`)
            .setColor('#e25822');

        await interaction.reply({ embeds: [embed] });
    }
};
