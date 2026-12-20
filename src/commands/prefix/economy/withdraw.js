'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'withdraw',
  aliases: ['with', 'rut'],
  description: 'Rút tiền từ ngân hàng',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      let amountStr = args[0];
      if(!amountStr) return message.reply({ content: '❌ Vui lòng nhập số tiền cần rút (hoặc all)!', flags: 64 });
      
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      let amount = 0;
      if(amountStr.toLowerCase() === 'all') amount = userEco.bank;
      else amount = parseInt(amountStr);
      
      if(isNaN(amount) || amount <= 0) return message.reply({ content: '❌ Số tiền không hợp lệ!', flags: 64 });
      if(userEco.bank < amount) return message.reply({ content: '❌ Bạn không có đủ tiền trong ngân hàng!', flags: 64 });
      
      userEco.bank -= amount;
      userEco.balance += amount;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🏦 Rút tiền').setDescription(`Bạn đã rút **${amount}** 🪙 từ ngân hàng!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
