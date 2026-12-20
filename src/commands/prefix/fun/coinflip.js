'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'coinflip',
  aliases: ['cf', 'flip', 'toss'],
  description: '!coinflip — Tung đồng xu',
  category: 'Fun',
  cooldown: 3,

  async execute(message, args, client) {
    const result = Math.random() < 0.5 ? '🪙 Mặt ngửa (Heads)' : '🎭 Mặt sấp (Tails)';
    const embed = new EmbedBuilder()
      .setColor('#F9CA24').setTitle('🪙 Tung Đồng Xu')
      .setDescription(`**${result}**`)
      .setFooter({ text: `Tung bởi ${message.author.tag} • Bản quyền thuộc về Aqua Studio & Khánh Linh` })
      .setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
