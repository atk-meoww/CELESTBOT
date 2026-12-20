const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('change-my-mind')
        .setDescription('Change My Mind meme format')
        .addStringOption(option => option.setName('topic').setDescription('Chủ đề').setRequired(true)),
    async execute(interaction) {
        const topic = interaction.options.getString('topic');
        
        const embed = new EmbedBuilder()
            .setTitle('☕ Change My Mind')
            .setDescription(`**${topic}**\n\n*Change my mind.*`)
            .setColor('Blue');

        await interaction.reply({ embeds: [embed] });
    }
};
