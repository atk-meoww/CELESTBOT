'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'leave',
  aliases: ['roi', 'cut'],
  description: '.leave — Đuổi Bot khỏi kênh Voice',
  category: 'Music',
  cooldown: 5,
  async execute(message, args, client) {
    const player = client.distube || client.musicPlayer;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    try {
      player.voices.leave(message.guild);
      message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('👋 Đã rời khỏi kênh Voice. Hẹn gặp lại!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    } catch (err) {
      message.reply(`❌ Lỗi khi rời kênh: ${err.message}`);
    }
  }
};
