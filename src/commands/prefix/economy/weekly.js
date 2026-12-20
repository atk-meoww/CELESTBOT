'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'weekly',
  aliases: ['tuan'],
  description: 'Nhận lương hàng tuần',
  category: 'Economy',
  cooldown: 604800,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      userEco.balance += 1000;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('📅 Lương tuần').setDescription(`Bạn đã nhận được **1000** 🪙 lương hàng tuần!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
