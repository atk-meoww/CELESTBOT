'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'volume',
  description: 'volume.volume_1787',
  category: 'Music',
  data: new SlashCommandBuilder().setName('volume').setDescription('Thay đổi âm lượng của bot nhạc').addIntegerOption(opt => opt.setName('level').setDescription('Mức âm lượng (1-200)').setRequired(true).setMinValue(1).setMaxValue(200)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "volume.volume_1790"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "volume.volume_1791"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "volume.volume_1792"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "volume.volume_1793"));
    }
    const queue = player.getQueue(interactionOrMessage.guild);
    if (!queue) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "volume.volume_1794"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "volume.volume_1795"));
    }
    const volume = isSlash ? interactionOrMessage.options.getInteger('level') : parseInt(args[0]);
    if (isNaN(volume) || volume < 1 || volume > 200) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "volume.volume_1796"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "volume.volume_1797"));
    }
    queue.setVolume(volume);
    interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#3498DB').setDescription(i18n.get(lang, "volume.volume_1798", {
        param0: volume
      })).setFooter({
        text: i18n.get(lang, "volume.volume_1799")
      })]
    });
  }
};