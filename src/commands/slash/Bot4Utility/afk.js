'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const afkStore = new Map();
module.exports = {
  name: 'afk',
  category: 'Bot4Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('afk').setDescription('Thiết lập trạng thái treo máy (AFK)').addStringOption(option => option.setName('reason').setDescription('Lý do bạn treo máy').setRequired(false)),
  afkStore,
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const user = isSlash ? interaction.user : interaction.author;
    const reason = isSlash ? interaction.options.getString('reason') : args.join(' ');
    const finalReason = reason || i18n.get(lang, "afk.afk_558");
    afkStore.set(user.id, {
      reason: finalReason,
      timestamp: Date.now()
    });
    const embed = new EmbedBuilder().setColor('#F9CA24').setDescription(i18n.get(lang, "afk.afk_559", {
      param0: user.username,
      param1: finalReason
    }));
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};