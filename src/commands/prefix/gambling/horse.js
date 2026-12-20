const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'horse',
    description: 'Đua ngựa',
    category: 'gambling',
    async run(client, message, args) {
        try {
            const amount = parseInt(args[0]);
            const horse = parseInt(args[1]);
            if(!amount || !horse || horse < 1 || horse > 5) return message.reply('Sử dụng: !horse <tiền> <1-5>');
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            if(eco.money < amount) return message.reply('Không đủ tiền!');
            
            const winner = Math.floor(Math.random() * 5) + 1;
            const win = horse === winner;
            if(win) eco.money += amount * 5;
            else eco.money -= amount;
            
            await eco.save();
            const embed = new EmbedBuilder().setTitle('🏇 Đua ngựa').setDescription(`Ngựa về nhất là số **${winner}**!
Bạn đã **${win ? 'Thắng (x5)' : 'Thua'}**!`).setColor(win ? 'Green' : 'Red');
            message.reply({ embeds: [embed] });
        } catch(e) { console.error(e); message.reply('Có lỗi xảy ra!'); }
    }
};