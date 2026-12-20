'use strict';

module.exports = {
  name: 'autoplay',
  description: '!autoplay — Bật/tắt chế độ tự động phát nhạc liên tục (24/7)',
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
    
    const mode = player.toggleAutoplay(voiceChannel);
    const replyMsg = mode ? '♾️ Đã **BẬT** chế độ Autoplay (Tự động phát bài liên quan 24/7)' : '🛑 Đã **TẮT** chế độ Autoplay';
    
    await message.reply(replyMsg);
  }
};
