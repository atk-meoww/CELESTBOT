'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'deposit',
  aliases: ['dep', 'gui'],
  description: 'Gửi tiền vào ngân hàng',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      let amountStr = args[0];
      if(!amountStr) return message.reply({ content: '❌ Vui lòng nhập số tiền cần gửi (hoặc all)!', flags: 64 });
      
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      let amount = 0;
      if(amountStr.toLowerCase() === 'all') amount = userEco.balance;
      else amount = parseInt(amountStr);
      
      if(isNaN(amount) || amount <= 0) return message.reply({ content: '❌ Số tiền không hợp lệ!', flags: 64 });
      if(userEco.balance < amount) return message.reply({ content: '❌ Bạn không có đủ tiền trong ví!', flags: 64 });
      
      userEco.balance -= amount;
      userEco.bank += amount;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🏦 Gửi tiền').setDescription(`Bạn đã gửi **${amount}** 🪙 vào ngân hàng!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
