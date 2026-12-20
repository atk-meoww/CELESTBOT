'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'editsnipe',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('editsnipe').setDescription('Xem nội dung tin nhắn trước khi bị chỉnh sửa'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const channelId = interaction.channel.id;
    const mainClient = client.cluster ? client.cluster.client1 : client;
    if (!mainClient.editSnipeCache) mainClient.editSnipeCache = new Map();
    const snipe = mainClient.editSnipeCache.get(channelId);
    if (!snipe) {
      const errMsg = i18n.get(lang, "editsnipe.editsnipe_596");
      return isSlash ? interaction.reply({
        content: errMsg,
        flags: 64
      }) : interaction.reply(errMsg);
    }
    const embed = new EmbedBuilder().setColor('#F9CA24').setAuthor({
      name: snipe.author.tag,
      iconURL: snipe.author.displayAvatarURL()
    }).addFields({
      name: i18n.get(lang, "editsnipe.editsnipe_597"),
      value: snipe.oldContent || i18n.get(lang, "editsnipe.editsnipe_598")
    }, {
      name: 'Sau',
      value: snipe.newContent || i18n.get(lang, "editsnipe.editsnipe_599")
    }).setTimestamp(snipe.editedAt || snipe.timestamp).setFooter({
      text: i18n.get(lang, "editsnipe.editsnipe_600")
    });
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};