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
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacmax.nhacmax_1696")).setFooter({
      text: i18n.get(lang, "nhacmax.nhacmax_1697")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacmax.nhacmax_1698")).setFooter({
      text: i18n.get(lang, "nhacmax.nhacmax_1699")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  if (queue.filters.has('max')) {
    queue.filters.remove('max');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacmax.nhacmax_1700")).setFooter({
      text: i18n.get(lang, "nhacmax.nhacmax_1701")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  } else {
    queue.filters.add('max');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacmax.nhacmax_1702")).setFooter({
      text: i18n.get(lang, "nhacmax.nhacmax_1703")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
}
module.exports = {
  name: 'nhacmax',
  description: 'nhacmax.nhacmax_1704',
  category: 'Music',
  data: new SlashCommandBuilder().setName('nhacmax').setDescription('Bật/tắt filter MAX (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};