'use strict';

const {
  SlashCommandBuilder
} = require('discord.js');
module.exports = {
  name: 'autoplay',
  description: 'Tự động phát nhạc liên tục 24/7 (Autoplay)',
  category: 'Music',
  data: new SlashCommandBuilder().setName('autoplay').setDescription('Bật/tắt chế độ tự động phát nhạc liên tục (Autoplay 24/7)'),
  async execute(interactionOrMessage, args, client) {
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    
    if (!voiceChannel) {
      const msg = '❌ Bạn phải vào một kênh thoại trước!';
      return isSlash ? interactionOrMessage.reply({ content: msg, flags: 64 }) : interactionOrMessage.reply(msg);
    }
    
    const player = client.distube || client.musicPlayer;
    if (!player) return;
    
    const queue = player.getQueue(voiceChannel);
    if (!queue) {
      const msg = '❌ Hiện tại không có bài nhạc nào đang phát!';
      return isSlash ? interactionOrMessage.reply({ content: msg, flags: 64 }) : interactionOrMessage.reply(msg);
    }
    
    const mode = player.toggleAutoplay(voiceChannel);
    const replyMsg = mode ? '♾️ Đã **BẬT** chế độ Autoplay (Tự động phát bài liên quan 24/7)' : '🛑 Đã **TẮT** chế độ Autoplay';
    
    if (isSlash) {
      await interactionOrMessage.reply(replyMsg);
    } else {
      await interactionOrMessage.reply(replyMsg);
    }
  }
};
