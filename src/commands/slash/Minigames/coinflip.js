const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Flip a coin'),
    async execute(interaction) {
        const outcome = Math.random() < 0.5 ? 'Heads (Ngửa)' : 'Tails (Sấp)';
        
        const embed = new EmbedBuilder()
            .setTitle('🪙 Coin Flip (Tung đồng xu)')
            .setDescription(`The coin landed on: **${outcome}**!`)
            .setColor('Gold')
            .setTimestamp();
            
        await interaction.reply({ embeds: [embed] });
    }
};
