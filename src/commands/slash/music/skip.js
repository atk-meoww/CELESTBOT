'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'skip',
  description: 'skip.skip_1749',
  category: 'Music',
  data: new SlashCommandBuilder().setName('skip').setDescription('Bỏ qua bài hát đang phát hiện tại'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "skip.skip_1751"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "skip.skip_1752"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "skip.skip_1753"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "skip.skip_1754"));
    }
    const queue = player.getQueue(interactionOrMessage.guild);
    if (!queue) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "skip.skip_1755"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "skip.skip_1756"));
    }
    try {
      if (queue.songs.length <= 1) {
        await queue.stop();
        interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor('#F1C40F').setDescription(i18n.get(lang, "skip.skip_1757")).setFooter({
            text: i18n.get(lang, "skip.skip_1758")
          })]
        });
      } else {
        await queue.skip();
        interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor('#F1C40F').setDescription(i18n.get(lang, "skip.skip_1759")).setFooter({
            text: i18n.get(lang, "skip.skip_1760")
          })]
        });
      }
    } catch (e) {
      isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "skip.skip_1761", {
          param0: e.message
        }),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "skip.skip_1762", {
        param0: e.message
      }));
    }
  }
};