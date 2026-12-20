const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rockpaperscissors')
        .setDescription('Play Rock Paper Scissors with the bot')
        .addStringOption(option => 
            option.setName('choice')
                .setDescription('Your choice')
                .setRequired(true)
                .addChoices(
                    { name: 'Rock (Búa)', value: 'rock' },
                    { name: 'Paper (Bao)', value: 'paper' },
                    { name: 'Scissors (Kéo)', value: 'scissors' }
                )),
    async execute(interaction) {
        const userChoice = interaction.options.getString('choice');
        const choices = ['rock', 'paper', 'scissors'];
        const emojis = { rock: '✊', paper: '✋', scissors: '✌️' };
        
        const botChoice = choices[Math.floor(Math.random() * choices.length)];
        
        let result = '';
        if (userChoice === botChoice) result = "It's a tie! (Hòa!)";
        else if (
            (userChoice === 'rock' && botChoice === 'scissors') ||
            (userChoice === 'paper' && botChoice === 'rock') ||
            (userChoice === 'scissors' && botChoice === 'paper')
        ) {
            result = 'You win! (Bạn thắng!)';
        } else {
            result = 'You lose! (Bạn thua!)';
        }

        const embed = new EmbedBuilder()
            .setTitle('Rock Paper Scissors (Oẳn tù tì)')
            .setColor(result.includes('win') ? 'Green' : result.includes('lose') ? 'Red' : 'Yellow')
            .addFields(
                { name: 'Your choice', value: `${emojis[userChoice]} ${userChoice}`, inline: true },
                { name: 'Bot choice', value: `${emojis[botChoice]} ${botChoice}`, inline: true },
                { name: 'Result', value: result }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
