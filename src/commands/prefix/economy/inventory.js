'use strict';
const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'inventory',
  aliases: ['inv', 'tuido'],
  description: 'Xem túi đồ của bạn',
  category: 'Economy',
  cooldown: 5,

  async execute(message, args, client) {
    try {
      const guildId = message.guild.id;
      const author = message.author;
      const [userEco] = await Economy.findOrCreate({ where: { userId: author.id, guildId } });
      
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let shopItems = [];
      try { shopItems = JSON.parse(fs.readFileSync(shopPath, 'utf8')); } catch(e) {}
      
      const inv = userEco.inventory;
      if(!inv || inv.length === 0) return message.reply({ embeds: [new EmbedBuilder().setColor(0x7B2FBE).setTitle('🎒 Túi đồ').setDescription('Túi đồ của bạn đang trống.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      
      let display = {};
      inv.forEach(id => { display[id] = (display[id] || 0) + 1; });
      
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle('🎒 Túi đồ của bạn').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
      for(const [id, count] of Object.entries(display)) {
        const itemInfo = shopItems.find(i => i.id === id);
        const name = itemInfo ? itemInfo.name : id;
        embed.addFields({ name: `${name} x${count}`, value: `ID: \`${id}\``, inline: true });
      }
      
      return message.reply({ embeds: [embed] });
    } catch(err) {
      console.error(err);
      return message.reply('❌ Có lỗi xảy ra!').catch(()=>null);
    }
  }
};
