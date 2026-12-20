'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'volume',
  aliases: ['vol', 'v'],
  description: '!volume <1-100> — Điều chỉnh âm lượng nhạc',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const player = client.distube;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    const queue = player.getQueue(message.guild);
    if (!queue) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Hiện không có nhạc đang phát!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    if (!args[0]) return message.reply({ embeds: [new EmbedBuilder().setColor('#3498DB').setDescription(`🔊 Âm lượng hiện tại: **${queue.volume}%**`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const volume = parseInt(args[0]);
    if (isNaN(volume) || volume < 1 || volume > 100) {
      return message.reply('❌ Vui lòng nhập âm lượng từ 1 đến 100!');
    }

    queue.setVolume(volume);
    message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`🔊 Đã chỉnh âm lượng thành **${volume}%**`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
  }
};
