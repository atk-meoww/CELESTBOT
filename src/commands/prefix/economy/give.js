'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'give',
  aliases: ['addmoney'],
  description: 'Thêm tiền cho người dùng (Admin)',
  category: 'Economy',
  cooldown: 0,

  async execute(message, args, client) {
    try {
      if(!message.member.permissions.has('Administrator')) return message.reply({ content: '❌ Bạn không có quyền Admin!', flags: 64 });
      
      const target = message.mentions.users.first();
      let amount = parseInt(args[1]);
      
      if(!target || isNaN(amount) || amount <= 0) return message.reply({ content: '❌ Cú pháp: `!give <@user> <số tiền>`', flags: 64 });
      
      const guildId = message.guild.id;
      const [targetEco] = await Economy.findOrCreate({ where: { userId: target.id, guildId } });
      targetEco.balance += amount;
      await targetEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('💸 Chuyển tiền (Admin)').setDescription(`Đã cấp **${amount}** 🪙 cho ${target.username}!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
