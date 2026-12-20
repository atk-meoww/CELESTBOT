'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
async function handleCommand(interactionOrMessage, client) {
  const lang = interactionOrMessage?.lang || 'vi';
  const i18n = interactionOrMessage?.i18n || require('../../../utils/i18n');
  if (!isAdmin(interactionOrMessage)) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacrs.nhacrs_1706")).setFooter({
      text: i18n.get(lang, "nhacrs.nhacrs_1707")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacrs.nhacrs_1708")).setFooter({
      text: i18n.get(lang, "nhacrs.nhacrs_1709")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  if (queue.filters.has('rs')) {
    queue.filters.remove('rs');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacrs.nhacrs_1710")).setFooter({
      text: i18n.get(lang, "nhacrs.nhacrs_1711")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  } else {
    queue.filters.add('rs');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacrs.nhacrs_1712")).setFooter({
      text: i18n.get(lang, "nhacrs.nhacrs_1713")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
}
module.exports = {
  name: 'nhacrs',
  description: 'nhacrs.nhacrs_1714',
  category: 'Music',
  data: new SlashCommandBuilder().setName('nhacrs').setDescription('Bật/tắt filter RS (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};