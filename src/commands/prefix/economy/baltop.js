'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');
const { sequelize } = require('../../../utils/db');

module.exports = {
  name: 'baltop',
  aliases: ['top', 'rich'],
  description: 'Bảng xếp hạng đại gia',
  category: 'Economy',
  cooldown: 10,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const topUsers = await Economy.findAll({
        where: { guildId },
        order: [
          [sequelize.literal('(balance + bank)'), 'DESC']
        ],
        limit: 10
      });
      
      if(!topUsers.length) return message.reply({ content: 'Chưa có ai trong bảng xếp hạng!', flags: 64 });
      
      const embed = new EmbedBuilder().setColor(0xFFD700).setTitle('🏆 Bảng xếp hạng đại gia').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      let desc = '';
      for(let i=0; i<topUsers.length; i++) {
        const u = topUsers[i];
        const total = Number(u.balance) + Number(u.bank);
        desc += `**#${i+1}** <@${u.userId}> - ${total} 🪙\n`;
      }
      embed.setDescription(desc);
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
