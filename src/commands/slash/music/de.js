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
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "de.de_1641")).setFooter({
      text: i18n.get(lang, "de.de_1642")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "de.de_1643")).setFooter({
      text: i18n.get(lang, "de.de_1644")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  if (queue.filters.has('de')) {
    queue.filters.remove('de');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "de.de_1645")).setFooter({
      text: i18n.get(lang, "de.de_1646")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  } else {
    queue.filters.add('de');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "de.de_1647")).setFooter({
      text: i18n.get(lang, "de.de_1648")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
}
module.exports = {
  name: 'de',
  description: 'de.de_1649',
  category: 'Music',
  data: new SlashCommandBuilder().setName('de').setDescription('Xử lý audio (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};