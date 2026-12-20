const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'coinflip',
    description: 'Flip a coin',
    category: 'Minigames',
    async run(client, message, args) {
        const outcome = Math.random() < 0.5 ? 'Heads (Ngửa)' : 'Tails (Sấp)';
        
        const embed = new EmbedBuilder()
            .setTitle('🪙 Coin Flip (Tung đồng xu)')
            .setDescription(`The coin landed on: **${outcome}**!`)
            .setColor('Gold')
            .setTimestamp();
            
        await message.reply({ embeds: [embed] });
    }
};
