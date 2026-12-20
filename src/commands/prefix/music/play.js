'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'play',
  aliases: ['p', 'phat'],
  description: '!play <tên bài/URL YouTube> — Phát nhạc',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const query = args.join(' ');
    if (!query) return message.reply('❌ Cú pháp: `!play <tên bài hát hoặc URL>`');

    const voiceChannel = message.member.voice.channel;
    if (!voiceChannel) return message.reply('❌ Bạn cần vào **voice channel** trước!');

    const player = client.distube || client.musicPlayer;
    if (!player) {
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757')
        .setTitle('🎵 Music')
        .setDescription('❌ Hệ thống nhạc chưa được khởi tạo!\n\nĐể dùng nhạc, cần cấu hình `DisTube` trong `src/index.js`.\nXem hướng dẫn: https://distube.js.org/')
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    }

    try {
      await player.play(voiceChannel, query, { member: message.member, textChannel: message.channel });
    } catch (err) {
      message.reply(`❌ Lỗi phát nhạc: ${err.message}`);
    }
  }
};
