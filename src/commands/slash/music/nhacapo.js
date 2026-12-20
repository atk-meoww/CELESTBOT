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
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacapo.nhacapo_1686")).setFooter({
      text: i18n.get(lang, "nhacapo.nhacapo_1687")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  const discordClient = client || interactionOrMessage.client;
  const queue = discordClient.distube.getQueue(interactionOrMessage);
  if (!queue) {
    const errorEmbed = new EmbedBuilder().setColor('#FF0000').setDescription(i18n.get(lang, "nhacapo.nhacapo_1688")).setFooter({
      text: i18n.get(lang, "nhacapo.nhacapo_1689")
    });
    return interactionOrMessage.reply({
      embeds: [errorEmbed]
    });
  }
  if (queue.filters.has('apo')) {
    queue.filters.remove('apo');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacapo.nhacapo_1690")).setFooter({
      text: i18n.get(lang, "nhacapo.nhacapo_1691")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  } else {
    queue.filters.add('apo');
    const embed = new EmbedBuilder().setColor('#00FF00').setDescription(i18n.get(lang, "nhacapo.nhacapo_1692")).setFooter({
      text: i18n.get(lang, "nhacapo.nhacapo_1693")
    });
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
}
module.exports = {
  name: 'nhacapo',
  description: 'nhacapo.nhacapo_1694',
  category: 'Music',
  data: new SlashCommandBuilder().setName('nhacapo').setDescription('Bật/tắt filter APO (Admin only)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    return handleCommand(interaction, client);
  },
  async run(client, message, args) {
    return handleCommand(message, client);
  }
};