'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'queue',
  aliases: ['q', 'list'],
  description: '!queue — Xem hàng đợi nhạc',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const player = client.distube;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    const queue = player.getQueue(message.guild);
    if (!queue || !queue.songs.length) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Hàng đợi đang trống!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const q = queue.songs
      .map((song, i) => `${i === 0 ? 'Mặc định (Đang phát):' : `${i}.`} ${song.name} - \`${song.formattedDuration}\``)
      .slice(0, 10)
      .join('\n');

    message.reply({ embeds: [new EmbedBuilder()
      .setColor('#00D26A')
      .setTitle('📜 Hàng Đợi Nhạc')
      .setDescription(`${q}\n${queue.songs.length > 10 ? `\n... và ${queue.songs.length - 10} bài khác` : ''}`)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
    ] });
  }
};
