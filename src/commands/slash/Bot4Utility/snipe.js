'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'snipe',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('snipe2').setDescription('Khôi phục tin nhắn bị xóa gần nhất'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const channelId = interaction.channel.id;
    const mainClient = client.cluster ? client.cluster.client1 : client;
    if (!mainClient.snipeCache) mainClient.snipeCache = new Map();
    const snipe = mainClient.snipeCache.get(channelId);
    if (!snipe) {
      const errMsg = i18n.get(lang, "snipe.snipe_639");
      return isSlash ? interaction.reply({
        content: errMsg,
        flags: 64
      }) : interaction.reply(errMsg);
    }
    const embed = new EmbedBuilder().setColor('#7B2FBE').setAuthor({
      name: snipe.author.tag,
      iconURL: snipe.author.displayAvatarURL()
    }).setDescription(snipe.content || i18n.get(lang, "snipe.snipe_640")).setTimestamp(snipe.deletedAt || snipe.timestamp).setFooter({
      text: i18n.get(lang, "snipe.snipe_641")
    });
    if (snipe.attachments && snipe.attachments.size > 0) {
      embed.setImage(snipe.attachments.first().url);
    } else if (snipe.image) {
      embed.setImage(snipe.image);
    }
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};