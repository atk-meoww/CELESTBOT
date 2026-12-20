'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'join',
  description: 'join.join_1651',
  category: 'Music',
  data: new SlashCommandBuilder().setName('join').setDescription('Gọi Bot vào kênh Voice (treo 24/24)'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "join.join_1653"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "join.join_1654"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "join.join_1655"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "join.join_1656"));
    }
    try {
      await player.voices.join(voiceChannel);
      interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "join.join_1657", {
          param0: voiceChannel.name
        })).setFooter({
          text: i18n.get(lang, "join.join_1658")
        })]
      });
    } catch (err) {
      isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "join.join_1659", {
          param0: err.message
        }),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "join.join_1660", {
        param0: err.message
      }));
    }
  }
};