const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'rockpaperscissors',
    description: 'Play Rock Paper Scissors with the bot',
    category: 'Minigames',
    async run(client, message, args) {
        const userChoice = args[0]?.toLowerCase();
        const validChoices = ['rock', 'paper', 'scissors', 'búa', 'bao', 'kéo'];
        
        if (!userChoice || !validChoices.includes(userChoice)) {
            return message.reply('Please choose valid option: `rock` (búa), `paper` (bao), or `scissors` (kéo)!');
        }

        let mappedChoice = userChoice;
        if (userChoice === 'búa') mappedChoice = 'rock';
        if (userChoice === 'bao') mappedChoice = 'paper';
        if (userChoice === 'kéo') mappedChoice = 'scissors';

        const choices = ['rock', 'paper', 'scissors'];
        const emojis = { rock: '✊', paper: '✋', scissors: '✌️' };
        const botChoice = choices[Math.floor(Math.random() * choices.length)];
        
        let result = '';
        if (mappedChoice === botChoice) result = "It's a tie! (Hòa!)";
        else if (
            (mappedChoice === 'rock' && botChoice === 'scissors') ||
            (mappedChoice === 'paper' && botChoice === 'rock') ||
            (mappedChoice === 'scissors' && botChoice === 'paper')
        ) {
            result = 'You win! (Bạn thắng!)';
        } else {
            result = 'You lose! (Bạn thua!)';
        }

        const embed = new EmbedBuilder()
            .setTitle('Rock Paper Scissors (Oẳn tù tì)')
            .setColor(result.includes('win') ? 'Green' : result.includes('lose') ? 'Red' : 'Yellow')
            .addFields(
                { name: 'Your choice', value: `${emojis[mappedChoice]} ${mappedChoice}`, inline: true },
                { name: 'Bot choice', value: `${emojis[botChoice]} ${botChoice}`, inline: true },
                { name: 'Result', value: result }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }
};
