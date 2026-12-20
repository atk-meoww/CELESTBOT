'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'hunt',
  aliases: ['disan'],
  description: 'Đi săn kiếm tiền',
  category: 'Economy',
  cooldown: 7200,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      const amount = Math.floor(Math.random() * 171) + 80;
      userEco.balance += amount;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0xFF8C00).setTitle('🏹 Đi săn').setDescription(`Bạn đã săn được một con thú và bán được **${amount}** 🪙!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
