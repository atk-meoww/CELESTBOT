'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'bank',
  aliases: ['bal', 'balance', 'taikhoan'],
  description: 'Xem số dư',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      const author = message.author;
      const target = message.mentions.users.first();
      const user = target || author;
      
      const guildId = message.guild.id;
      const [userEco] = await Economy.findOrCreate({ where: { userId: user.id, guildId } });
      
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(`💰 Tài khoản của ${user.username}`).addFields(
        { name: 'Ví (Balance)', value: `**${userEco.balance}** 🪙`, inline: true },
        { name: 'Ngân hàng (Bank)', value: `**${userEco.bank}** 🪙`, inline: true },
        { name: 'Tổng (Total)', value: `**${Number(userEco.balance) + Number(userEco.bank)}** 🪙`, inline: true }
      ).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
