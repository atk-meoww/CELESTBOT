'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits
} = require('discord.js');
const ModLog = require('../../../models/ModLog');
module.exports = {
  name: 'nuke',
  description: 'nuke.nuke_1482',
  category: 'Moderation',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('nuke').setDescription('Xóa và tạo lại kênh hiện tại (giữ nguyên tên & cài đặt)').setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const channel = interactionOrMessage.channel;
    const confirmBtn = new ButtonBuilder().setCustomId(`nuke_confirm_${channel.id}`).setLabel(i18n.get(lang, "nuke.nuke_1484")).setStyle(ButtonStyle.Danger);
    const cancelBtn = new ButtonBuilder().setCustomId('nuke_cancel').setLabel(i18n.get(lang, "nuke.nuke_1485")).setStyle(ButtonStyle.Secondary);
    const row = new ActionRowBuilder().addComponents(confirmBtn, cancelBtn);
    const confirmEmbed = new EmbedBuilder().setColor('#FF4757').setTitle(i18n.get(lang, "nuke.nuke_1486")).setDescription(i18n.get(lang, "nuke.nuke_1487")).setFooter({
      text: i18n.get(lang, "nuke.nuke_1488")
    });
    const reply = isSlash ? await interactionOrMessage.reply({
      embeds: [confirmEmbed],
      components: [row],
      fetchReply: true
    }) : await interactionOrMessage.reply({
      embeds: [confirmEmbed],
      components: [row]
    });
    const collector = channel.createMessageComponentCollector({
      filter: i => i.customId === 'nuke_cancel' && i.user.id === actor.id,
      time: 30000,
      max: 1
    });
    collector.on('collect', async i => {
      await i.update({
        embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "nuke.nuke_1489")).setFooter({
          text: i18n.get(lang, "nuke.nuke_1490")
        })],
        components: []
      });
    });
    collector.on('end', collected => {
      if (!collected.size) {
        if (reply.editable) reply.edit({
          components: []
        }).catch(() => {});
      }
    });
  }
};