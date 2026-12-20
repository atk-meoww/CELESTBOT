'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'stop',
  aliases: ['dung', 'leave', 'dc'],
  description: '!stop — Dừng nhạc và rời voice',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const player = client.distube || client.musicPlayer;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    const queue = player.getQueue ? player.getQueue(message.guild) : null;
    if (!queue) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Hiện không có nhạc đang phát!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    await player.stop(message.guild);
    if (player.voices) player.voices.leave(message.guild);
    await message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('⏹️ Đã dừng nhạc và rời kênh voice.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
  }
};
