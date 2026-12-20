'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'daovang',
  aliases: ['dv', 'mine'],
  description: '!daovang — Đi đào vàng kiếm tiền',
  category: 'Minigames',
  cooldown: 300,

  async execute(message) {
    const [doc] = await Economy.findOrCreate({ where: { userId: message.author.id, guildId: message.guild.id }, defaults: { balance: 0, bank: 0 } });
    
    const amount = Math.floor(Math.random() * 900) + 100;
    const isBomb = Math.random() < 0.15;

    if (isBomb) {
      const penalty = Math.floor(amount / 2);
      doc.balance -= penalty;
      if (doc.balance < 0) doc.balance = 0;
      await doc.save();
      return message.reply(`💥 BÙM! Bạn đào trúng bom và mất ` + penalty + ` 🪙! Số dư: ` + doc.balance + ` 🪙`);
    } else {
      doc.balance += amount;
      await doc.save();
      return message.reply(`⛏️ Cạch cạch... Bạn đào được cục vàng trị giá **${amount}** 🪙! Số dư: ` + doc.balance + ` 🪙`);
    }
  }
};