const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dice')
        .setDescription('Roll a dice')
        .addIntegerOption(option =>
            option.setName('sides')
                .setDescription('Number of sides on the dice (default: 6)')
                .setMinValue(2)
                .setMaxValue(100)
                .setRequired(false)),
    async execute(interaction) {
        const sides = interaction.options.getInteger('sides') || 6;
        const result = Math.floor(Math.random() * sides) + 1;
        
        const embed = new EmbedBuilder()
            .setTitle('🎲 Dice Roll (Đổ xúc xắc)')
            .setDescription(`You rolled a **${result}** (1-${sides})`)
            .setColor('Random')
            .setTimestamp();
            
        await interaction.reply({ embeds: [embed] });
    }
};
