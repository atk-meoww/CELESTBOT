'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'avatar',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('avatar').setDescription('Xem ảnh đại diện của một người').addUserOption(option => option.setName('user').setDescription('Người bạn muốn xem').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const targetUser = isSlash ? interaction.options.getUser('user') || interaction.user : interaction.mentions.users.first() || interaction.author;
    const avatarUrl = targetUser.displayAvatarURL({
      extension: 'png',
      size: 1024,
      forceStatic: false
    });
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "avatar.avatar_562", {
      param0: targetUser.username
    })).setImage(avatarUrl).setFooter({
      text: i18n.get(lang, "avatar.avatar_563")
    });
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};