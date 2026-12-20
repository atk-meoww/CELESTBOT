'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'beg',
  aliases: ['xin'],
  description: 'Xin tiền',
  category: 'Economy',
  cooldown: 1800,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      const amount = Math.floor(Math.random() * 41) + 10;
      userEco.balance += amount;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🙏 Xin tiền thành công').setDescription(`Một người qua đường đã cho bạn **${amount}** 🪙!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
