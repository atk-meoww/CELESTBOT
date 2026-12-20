const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'dice',
    description: 'Roll a dice',
    category: 'Minigames',
    async run(client, message, args) {
        let sides = 6;
        if (args[0] && !isNaN(args[0])) {
            sides = parseInt(args[0]);
            if (sides < 2 || sides > 100) sides = 6;
        }
        
        const result = Math.floor(Math.random() * sides) + 1;
        
        const embed = new EmbedBuilder()
            .setTitle('🎲 Dice Roll (Đổ xúc xắc)')
            .setDescription(`You rolled a **${result}** (1-${sides})`)
            .setColor('Random')
            .setTimestamp();
            
        await message.reply({ embeds: [embed] });
    }
};
