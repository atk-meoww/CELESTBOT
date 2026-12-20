'use strict';

module.exports = {
  name: '247',
  description: '!247 — Bật/tắt chế độ 24/7 (Bot không bao giờ rời kênh thoại)',
  category: 'Music',
  async run(client, message, args) {
    const voiceChannel = message.member?.voice?.channel;
    
    if (!voiceChannel) {
      return message.reply('❌ Bạn phải vào một kênh thoại trước!');
    }
    
    const player = client.distube || client.musicPlayer;
    if (!player) return;
    
    const queue = player.getQueue(voiceChannel);
    if (!queue) {
      return message.reply('❌ Hiện tại không có bài nhạc nào đang phát!');
    }
    
    queue._247 = !queue._247;
    const replyMsg = queue._247 
      ? '♾️ Đã **BẬT** chế độ 24/7 (Bot sẽ không rời kênh khi hết nhạc hoặc kênh trống)' 
      : '🛑 Đã **TẮT** chế độ 24/7';
    
    await message.reply(replyMsg);
  }
};
