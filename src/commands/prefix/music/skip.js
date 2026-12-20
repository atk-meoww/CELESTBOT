'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'skip',
  aliases: ['next', 's'],
  description: '!skip — Bỏ qua bài hiện tại',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const player = client.distube;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    const queue = player.getQueue(message.guild);
    if (!queue) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Hiện không có nhạc đang phát!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    try {
      if (queue.songs.length <= 1 && !queue.autoplay) {
        await player.stop(message.guild);
        return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('⏹️ Đã bỏ qua bài cuối cùng và dừng nhạc.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      }
      await player.skip(message.guild);
      await message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('⏭️ Đã bỏ qua bài hiện tại!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    } catch (e) {
      return message.reply(`❌ Lỗi: ${e.message}`);
    }
  }
};
