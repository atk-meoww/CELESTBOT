const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'memory',
    description: 'Chơi trò chơi memory thú vị!',
    category: 'Minigames',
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
        
        
        const embed = new EmbedBuilder()
            .setTitle('🎮 Memory')
            .setDescription('Trò chơi memory đang trong giai đoạn phát triển!\nHãy chờ bản cập nhật sắp tới.')
            .setColor('Random');
        if (eco) {
            embed.setFooter({ text: `Tiền của bạn: ${eco.money}` });
            await eco.save();
        }
        await message.reply({ embeds: [embed] });

    }
};