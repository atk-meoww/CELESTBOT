'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'gift',
  aliases: ['pay', 'transfer'],
  description: 'Chuyển tiền cho người khác',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      const author = message.author;
      const target = message.mentions.users.first();
      let amount = parseInt(args[1]);
      
      if(!target || isNaN(amount) || amount <= 0) return message.reply({ content: '❌ Cú pháp: `!gift <@user> <số tiền>`', flags: 64 });
      if(target.bot || target.id === author.id) return message.reply({ content: '❌ Người nhận không hợp lệ!', flags: 64 });
      
      const guildId = message.guild.id;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      const [targetEco] = await Economy.findOrCreate({ where: { userId: target.id, guildId } });
      
      if(userEco.balance < amount) return message.reply({ content: '❌ Bạn không đủ tiền trong ví!', flags: 64 });
      
      userEco.balance -= amount;
      targetEco.balance += amount;
      await userEco.save();
      await targetEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🎁 Chuyển tiền').setDescription(`Bạn đã tặng **${amount}** 🪙 cho ${target.username}!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
