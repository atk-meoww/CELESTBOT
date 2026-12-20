'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'leave',
  description: 'leave.leave_1661',
  category: 'Music',
  data: new SlashCommandBuilder().setName('leave').setDescription('Đuổi Bot khỏi kênh Voice'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "leave.leave_1663"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "leave.leave_1664"));
    }
    try {
      player.voices.leave(interactionOrMessage.guild);
      interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "leave.leave_1665")).setFooter({
          text: i18n.get(lang, "leave.leave_1666")
        })]
      });
    } catch (err) {
      isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "leave.leave_1667", {
          param0: err.message
        }),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "leave.leave_1668", {
        param0: err.message
      }));
    }
  }
};