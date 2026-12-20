'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'crime',
  aliases: ['toipham'],
  description: 'Làm việc phạm pháp',
  category: 'Economy',
  cooldown: 14400,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      const win = Math.random() < 0.45;
      if (win) {
        const amount = Math.floor(Math.random() * 251) + 150;
        userEco.balance += amount;
        await userEco.save();
        const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🦹 Phạm pháp thành công').setDescription(`Bạn thực hiện phi vụ trót lọt và kiếm được **${amount}** 🪙!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
        return message.reply({ embeds: [embed] });
      } else {
        const penalty = Math.floor(Math.random() * 201) + 100;
        userEco.balance = Math.max(0, userEco.balance - penalty);
        await userEco.save();
        const embed = new EmbedBuilder().setColor(0xFF0000).setTitle('🚓 Bị bắt!').setDescription(`Phi vụ thất bại, bạn bị phạt **${penalty}** 🪙!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
        return message.reply({ embeds: [embed] });
      }
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
