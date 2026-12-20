const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'invest',
    description: 'Đầu tư tiền',
    category: 'economy',
    async run(client, message, args) {
        try {
            const amount = parseInt(args[0]);
            if(!amount || isNaN(amount) || amount <= 0) return message.reply('Sử dụng: !invest <tiền>');
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            if(eco.money < amount) return message.reply('Không đủ tiền!');
            
            eco.money -= amount;
            const returnPerc = Math.random() * (1.5 - 0.8) + 0.8;
            const result = Math.floor(amount * returnPerc);
            eco.money += result;
            await eco.save();
            
            const embed = new EmbedBuilder().setTitle('📈 Đầu tư').setDescription(`Bạn đã đầu tư **${amount}**.
Do thị trường biến động, bạn thu về **${result}** (~+${Math.floor(returnPerc*100-100)}%).`).setColor(result > amount ? 'Green' : 'Red');
            message.reply({ embeds: [embed] });
        } catch(e) { console.error(e); message.reply('Có lỗi xảy ra!'); }
    }
};