'use strict';

const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  name: '247',
  description: 'Bật/tắt chế độ 24/7 (Bot không bao giờ rời kênh thoại)',
  category: 'Music',
  data: new SlashCommandBuilder().setName('247').setDescription('Bật/tắt chế độ 24/7 (Bot không bao giờ rời kênh thoại)'),
  async execute(interactionOrMessage, args, client) {
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    const guildId = interactionOrMessage.guildId;
    
    if (!voiceChannel) {
      const msg = '❌ Bạn phải vào một kênh thoại trước!';
      return isSlash ? interactionOrMessage.reply({ content: msg, flags: 64 }) : interactionOrMessage.reply(msg);
    }
    
    if (isSlash) await interactionOrMessage.deferReply();
    
    const GuildConfig = require('../../../models/GuildConfig');
    let gc = await GuildConfig.findOne({ where: { guildId } });
    if (!gc) gc = await GuildConfig.create({ guildId });
    
    gc.music247 = !gc.music247;
    await gc.save();
    
    const player = client.distube || client.musicPlayer;
    if (player) {
      const queue = player.getQueue(voiceChannel);
      if (queue) queue._247 = gc.music247;
    }
    
    const replyMsg = gc.music247 
      ? '♾️ Đã **BẬT** chế độ 24/7 (Bot sẽ không rời kênh khi hết nhạc hoặc kênh trống. Trạng thái đã được lưu!)' 
      : '🛑 Đã **TẮT** chế độ 24/7';
    
    if (isSlash) {
      await interactionOrMessage.editReply(replyMsg);
    } else {
      await interactionOrMessage.reply(replyMsg);
    }
  }
};
