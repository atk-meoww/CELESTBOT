'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'play',
  description: 'play.play_1726',
  category: 'Music',
  data: new SlashCommandBuilder().setName('play').setDescription('Phát nhạc từ YouTube, Spotify hoặc SoundCloud').addStringOption(opt => opt.setName('query').setDescription('Tên bài hát hoặc URL').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const query = isSlash ? interactionOrMessage.options.getString('query') : args.join(' ');
    if (!query) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "play.play_1729"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "play.play_1730"));
    }
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "play.play_1731"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "play.play_1732"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "play.play_1733"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "play.play_1734"));
    }
    if (isSlash) await interactionOrMessage.deferReply();
    try {
      await player.play(voiceChannel, query, {
        member: member,
        textChannel: interactionOrMessage.channel
      });
      if (isSlash) {
        await interactionOrMessage.editReply(i18n.get(lang, "play.play_1735", {
          param0: query
        }));
      } else {
        await interactionOrMessage.reply(i18n.get(lang, "play.play_1736", {
          param0: query
        }));
      }
    } catch (err) {
      if (isSlash) {
        await interactionOrMessage.editReply(i18n.get(lang, "play.play_1737", {
          param0: err.message
        }));
      } else {
        await interactionOrMessage.reply(i18n.get(lang, "play.play_1738", {
          param0: err.message
        }));
      }
    }
  }
};