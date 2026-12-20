'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'stop',
  description: 'stop.stop_1763',
  category: 'Music',
  data: new SlashCommandBuilder().setName('stop').setDescription('Dừng phát nhạc, xoá hàng đợi và rời kênh thoại'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "stop.stop_1765"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "stop.stop_1766"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "stop.stop_1767"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "stop.stop_1768"));
    }
    const queue = player.getQueue(interactionOrMessage.guild);
    if (!queue) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "stop.stop_1769"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "stop.stop_1770"));
    }
    await queue.stop();
    if (player.voices) player.voices.leave(interactionOrMessage.guild);
    interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "stop.stop_1771")).setFooter({
        text: i18n.get(lang, "stop.stop_1772")
      })]
    });
  }
};