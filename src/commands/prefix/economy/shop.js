'use strict';
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'shop',
  aliases: ['cuahang'],
  description: 'Xem cửa hàng',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let items = [];
      try { items = JSON.parse(fs.readFileSync(shopPath, 'utf8')); } catch(e) { return message.reply('❌ Không thể tải cửa hàng lúc này.'); }
      
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle('🛒 Cửa Hàng').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      if(items.length === 0) embed.setDescription('Cửa hàng hiện đang trống.');
      else {
        items.forEach(item => {
          embed.addFields({ name: `${item.name} - ${item.price} 🪙`, value: `ID: \`${item.id}\`\n${item.description}` });
        });
      }
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
