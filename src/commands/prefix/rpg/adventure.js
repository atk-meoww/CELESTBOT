const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'adventure',
    description: 'Chơi trò chơi adventure thú vị!',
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
        
        
        const events = [
            { text: 'Bạn tìm thấy một rương kho báu!', money: 150 },
            { text: 'Bạn đánh bại một con slime!', money: 50 },
            { text: 'Bạn vấp ngã và đánh rơi một ít tiền...', money: -20 },
            { text: 'Chuyến đi suôn sẻ, không có gì xảy ra.', money: 0 }
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        
        if (eco) {
            eco.money += event.money;
            if (eco.money < 0) eco.money = 0;
            await eco.save();
        }
        
        const embed = new EmbedBuilder()
            .setTitle('🏕️ Thám Hiểm')
            .setDescription(`${event.text}\n\nTiền hiện tại: ${eco ? eco.money : 0}`)
            .setColor('Green');
            
        await message.reply({ embeds: [embed] });
    
    }
};