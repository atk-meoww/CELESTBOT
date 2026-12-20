const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'hunt',
    description: 'Chơi trò chơi hunt thú vị!',
    category: 'RPG',
    async run(client, message, args) {
        const user = message.author;
        
        let eco = null;
        try {
            if (Economy && typeof Economy.findOne === 'function') {
                eco = await Economy.findOne({ where: { userId: user.id  } });
                if (!eco) eco = new Economy({ userId: user.id, money: 1000 });
            }
        } catch(e) {
            console.log("Economy model not ready");
        }
        
        
        const monsters = ['🦇 Dơi', '🐺 Sói', '🐻 Gấu', '🐲 Rồng'];
        const monster = monsters[Math.floor(Math.random() * monsters.length)];
        const damage = Math.floor(Math.random() * 50) + 10;
        const reward = Math.floor(Math.random() * 200) + 50;
        
        if (eco) { eco.money += reward; await eco.save(); }
        
        const embed = new EmbedBuilder()
            .setTitle('⚔️ Đi Săn')
            .setDescription(`Bạn đã tấn công ${monster} và gây ra ${damage} sát thương!\nBạn nhận được ${reward} tiền!`)
            .setColor('DarkRed');
            
        await message.reply({ embeds: [embed] });
    
    }
};