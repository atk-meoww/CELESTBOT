'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

const farms = new Map(); 

module.exports = {
  name: 'nongtrai',
  aliases: ['nt', 'farm'],
  description: '!nongtrai trồng | !nongtrai thuhoach',
  category: 'Minigames',
  cooldown: 5,

  async execute(message, args) {
    const action = args[0]?.toLowerCase();
    const [doc] = await Economy.findOrCreate({ where: { userId: message.author.id, guildId: message.guild.id }, defaults: { balance: 0, bank: 0 } });
    const userKey = `${message.guild.id}-${message.author.id}`;

    if (action === 'trong' || action === 'trồng') {
      if (farms.has(userKey)) return message.reply('❌ Bạn đang trồng cây rồi! Hãy chờ thu hoạch.');
      if (doc.balance < 500) return message.reply('❌ Bạn cần 500 🪙 để mua hạt giống!');
      
      doc.balance -= 500;
      await doc.save();
      farms.set(userKey, Date.now() + 60 * 60 * 1000);
      return message.reply('🌱 Đã trồng hạt giống thành công! Chi phí: 500 🪙. Hãy quay lại sau 1 tiếng để `!nongtrai thuhoach` nhé!');
    } 
    else if (action === 'thuhoach' || action === 'th') {
      if (!farms.has(userKey)) return message.reply('❌ Bạn chưa trồng cây nào cả! Dùng `!nongtrai trồng`');
      
      const harvestTime = farms.get(userKey);
      if (Date.now() < harvestTime) {
        const remaining = Math.ceil((harvestTime - Date.now()) / 60000);
        return message.reply(`⏳ Cây chưa chín! Còn khoảng ${remaining} phút nữa.`);
      }

      farms.delete(userKey);
      const yieldAmount = Math.floor(Math.random() * 1500) + 1000;
      doc.balance += yieldAmount;
      await doc.save();
      return message.reply(`🌾 Thu hoạch thành công! Bạn bán nông sản được **${yieldAmount}** 🪙. Số dư: ` + doc.balance + ` 🪙`);
    } 
    else {
      return message.reply('🚜 **Nông Trại:**\n- `!nongtrai trồng`: Mua và gieo hạt (500 🪙)\n- `!nongtrai thuhoach`: Thu hoạch sau 1 tiếng (Lãi 1000-2500 🪙)');
    }
  }
};