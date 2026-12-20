'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'join',
  aliases: ['vao'],
  description: '.join — Gọi Bot vào kênh Voice (treo 24/24)',
  category: 'Music',
  cooldown: 5,
  async execute(message, args, client) {
    const voiceChannel = message.member.voice.channel;
    if (!voiceChannel) return message.reply('❌ Bạn cần vào **voice channel** trước!');

    const player = client.distube || client.musicPlayer;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    try {
      await player.voices.join(voiceChannel);
      message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ Đã tham gia kênh 🔊 **${voiceChannel.name}** và sẽ treo 24/24 ở đây!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    } catch (err) {
      message.reply(`❌ Lỗi khi tham gia kênh: ${err.message}`);
    }
  }
};
