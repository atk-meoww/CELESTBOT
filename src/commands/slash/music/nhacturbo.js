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
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacturbo.nhacturbo_1716")).setFooter({
      text: i18n.get(lang, "nhacturbo.nhacturbo_1717")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacturbo.nhacturbo_1718")).setFooter({
      text: i18n.get(lang, "nhacturbo.nhacturbo_1719")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  if (queue.filters.has('turbo')) {
    queue.filters.remove('turbo');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacturbo.nhacturbo_1720")).setFooter({
      text: i18n.get(lang, "nhacturbo.nhacturbo_1721")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  } else {
    queue.filters.add('turbo');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacturbo.nhacturbo_1722")).setFooter({
      text: i18n.get(lang, "nhacturbo.nhacturbo_1723")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
}
module.exports = {
  name: 'nhacturbo',
  description: 'nhacturbo.nhacturbo_1724',
  category: 'Music',
  data: new SlashCommandBuilder().setName('nhacturbo').setDescription('Bật/tắt filter TURBO (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};