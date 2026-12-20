'use strict';

const {
  SlashCommandBuilder,
  AttachmentBuilder,
  EmbedBuilder
} = require('discord.js');
const path = require('path');
const fs = require('fs');
async function buildQrPayload(lang = 'vi', i18n = null) {
  const embed = new EmbedBuilder()
    .setColor('#FF69B4')
    .setImage('https://files.catbox.moe/5cax17.jpg');
  return {
    embeds: [embed]
  };
}
module.exports = {
  name: 'akiki',
  enabled: true,
  description: 'akiki.akiki_1802',
  category: 'Info',
  aliases: ['lq'],
  cooldown: 10,
  buildQrPayload,
  data: new SlashCommandBuilder().setName('akiki').setDescription('Gửi mã QR chuyển khoản của Akiki'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const payload = await buildQrPayload(lang, i18n);
    await interactionOrMessage.reply(payload);
  }
};