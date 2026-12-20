'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'banner',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('banner').setDescription('Xem ảnh bìa (banner) của một người').addUserOption(option => option.setName('user').setDescription('Người bạn muốn xem').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const targetUser = isSlash ? interaction.options.getUser('user') || interaction.user : interaction.mentions.users.first() || interaction.author;
    try {
      const fetchedUser = await client.users.fetch(targetUser.id, {
        force: true
      });
      const bannerUrl = fetchedUser.bannerURL({
        extension: 'png',
        size: 1024,
        forceStatic: false
      });
      if (!bannerUrl) {
        const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "banner.banner_566", {
          param0: fetchedUser.username
        }));
        return isSlash ? interaction.reply({
          embeds: [errEmbed]
        }) : interaction.reply({
          embeds: [errEmbed]
        });
      }
      const embed = new EmbedBuilder().setColor(fetchedUser.hexAccentColor || '#7B2FBE').setTitle(i18n.get(lang, "banner.banner_567", {
        param0: fetchedUser.username
      })).setImage(bannerUrl).setFooter({
        text: i18n.get(lang, "banner.banner_568")
      });
      return isSlash ? interaction.reply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error('[Banner] Error:', err);
      return isSlash ? interaction.reply(i18n.get(lang, "banner.banner_569")) : interaction.reply(i18n.get(lang, "banner.banner_570"));
    }
  }
};