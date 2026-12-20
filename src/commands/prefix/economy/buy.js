'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'buy',
  aliases: ['mua'],
  description: 'Mua vật phẩm từ cửa hàng',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      let itemId = args[0];
      if(!itemId) return message.reply({ content: '❌ Vui lòng nhập ID vật phẩm cần mua!', flags: 64 });
      
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let items = [];
      try { items = JSON.parse(fs.readFileSync(shopPath, 'utf8')); } catch(e) { return message.reply('❌ Lỗi tải cửa hàng.'); }
      
      const item = items.find(i => i.id === itemId);
      if(!item) return message.reply({ content: '❌ Vật phẩm không tồn tại!', flags: 64 });
      
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      if(userEco.balance < item.price) return message.reply({ content: '❌ Bạn không đủ tiền!', flags: 64 });
      
      userEco.balance -= item.price;
      let inv = userEco.inventory;
      inv.push(item.id);
      userEco.inventory = inv;
      await userEco.save();
      
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('🛍️ Mua thành công').setDescription(`Bạn đã mua **${item.name}** với giá **${item.price}** 🪙!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
