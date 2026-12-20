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
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "clearfilter.clearfilter_1633")).setFooter({
      text: i18n.get(lang, "clearfilter.clearfilter_1634")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "clearfilter.clearfilter_1635")).setFooter({
      text: i18n.get(lang, "clearfilter.clearfilter_1636")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  queue.filters.clear();
  const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "clearfilter.clearfilter_1637")).setFooter({
    text: i18n.get(lang, "clearfilter.clearfilter_1638")
  });
  return interactionOrMessage.reply({
    embeds: [embed]
  });
}
module.exports = {
  name: 'clearfilter',
  description: 'clearfilter.clearfilter_1639',
  category: 'Music',
  data: new SlashCommandBuilder().setName('clearfilter').setDescription('Tắt toàn bộ filter âm thanh (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};