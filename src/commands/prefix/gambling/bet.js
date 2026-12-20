const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'bet',
    description: 'Đặt cược tung đồng xu',
    category: 'gambling',
    async run(client, message, args) {
        try {
            const amount = parseInt(args[0]);
            const choice = args[1]?.toLowerCase();
            if(!amount || !['heads', 'tails', 'ngửa', 'sấp'].includes(choice)) return message.reply('Sử dụng: !bet <số tiền> <heads/tails/ngửa/sấp>');
            let parsedChoice = ['ngửa', 'heads'].includes(choice) ? 'heads' : 'tails';
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            if(eco.money < amount) return message.reply('Bạn không đủ tiền!');
            
            const result = Math.random() < 0.5 ? 'heads' : 'tails';
            const win = parsedChoice === result;
            if(win) eco.money += amount;
            else eco.money -= amount;
            
            await eco.save();
            const embed = new EmbedBuilder().setTitle('🪙 Tung đồng xu').setDescription(`Kết quả là **${result === 'heads' ? 'Ngửa' : 'Sấp'}**.
Bạn đã **${win ? 'Thắng' : 'Thua'}** ${amount} tiền!`).setColor(win ? 'Green' : 'Red');
            message.reply({ embeds: [embed] });
        } catch(error) {
            console.error(error);
            message.reply('Có lỗi xảy ra!');
        }
    }
};