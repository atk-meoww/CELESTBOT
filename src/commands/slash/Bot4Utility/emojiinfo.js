'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  parseEmoji
} = require('discord.js');
module.exports = {
  name: 'emojiinfo',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('emojiinfo').setDescription('Xem thông tin chi tiết của một emoji').addStringOption(option => option.setName('emoji').setDescription('Emoji cần xem').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const emojiStr = isSlash ? interaction.options.getString('emoji') : args[0];
    if (!emojiStr) return interaction.reply({
      content: i18n.get(lang, "emojiinfo.emojiinfo_603"),
      flags: 64
    });
    const parsed = parseEmoji(emojiStr);
    if (!parsed || !parsed.id) {
      return interaction.reply({
        content: i18n.get(lang, "emojiinfo.emojiinfo_604"),
        flags: 64
      });
    }
    const emojiUrl = `https://cdn.discordapp.com/emojis/${parsed.id}.${parsed.animated ? 'gif' : 'png'}?size=1024`;
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "emojiinfo.emojiinfo_605", {
      param0: parsed.name
    })).setThumbnail(emojiUrl).addFields({
      name: i18n.get(lang, "emojiinfo.emojiinfo_606"),
      value: parsed.name,
      inline: true
    }, {
      name: 'ID',
      value: parsed.id,
      inline: true
    }, {
      name: i18n.get(lang, "emojiinfo.emojiinfo_607"),
      value: parsed.animated ? i18n.get(lang, "emojiinfo.emojiinfo_608") : i18n.get(lang, "emojiinfo.emojiinfo_609"),
      inline: true
    }, {
      name: 'Code',
      value: `\`<${parsed.animated ? 'a' : ''}:${parsed.name}:${parsed.id}>\``,
      inline: false
    }, {
      name: i18n.get(lang, "emojiinfo.emojiinfo_610"),
      value: i18n.get(lang, "emojiinfo.emojiinfo_611", {
        param0: emojiUrl
      }),
      inline: false
    }).setFooter({
      text: i18n.get(lang, "emojiinfo.emojiinfo_612")
    });
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};