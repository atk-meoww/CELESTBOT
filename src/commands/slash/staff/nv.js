'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'nv',
  aliases: ['tuyennv', 'apply'],
  description: 'nv.nv_1990',
  category: 'Staff',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('nv').setDescription('Đăng đơn ứng tuyển Police & Helper').setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "nv.nv_1992")).setFooter({
          text: i18n.get(lang, "nv.nv_1993")
        })],
        flags: 64
      });
    }
    const content = i18n.get(lang, "nv.nv_1994");
    await interactionOrMessage.channel.send({
      content
    });
    if (!isSlash && interactionOrMessage.deletable) {
      await interactionOrMessage.delete().catch(() => {});
    } else if (isSlash) {
      await interactionOrMessage.reply({
        content: i18n.get(lang, "nv.nv_1995"),
        flags: 64
      });
    }
  }
};