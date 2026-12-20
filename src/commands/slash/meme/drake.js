const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('drake')
        .setDescription('Drake meme format')
        .addStringOption(option => option.setName('nah').setDescription('Điều không thích').setRequired(true))
        .addStringOption(option => option.setName('yeah').setDescription('Điều thích').setRequired(true)),
    async execute(interaction) {
        const nah = interaction.options.getString('nah');
        const yeah = interaction.options.getString('yeah');
        
        const embed = new EmbedBuilder()
            .setTitle('Drake Meme')
            .addFields(
                { name: '✋ Nah', value: nah },
                { name: '👉 Yeah', value: yeah }
            )
            .setColor('Orange');

        await interaction.reply({ embeds: [embed] });
    }
};
