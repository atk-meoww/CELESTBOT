'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  AttachmentBuilder
} = require('discord.js');
const path = require('path');
const fs = require('fs');
async function buildQrPayload(lang = 'vi', i18n = null) {
  const embed = new EmbedBuilder()
    .setColor('#FF69B4')
    .setImage('https://files.catbox.moe/vewxgh.jpg');
  return {
    embeds: [embed]
  };
}
module.exports = {
  name: 'qr',
  enabled: true,
  description: 'qr.qr_1806',
  category: 'Info',
  aliases: ['stk'],
  cooldown: 10,
  buildQrPayload,
  data: new SlashCommandBuilder().setName('qr').setDescription('Gửi mã QR chuyển khoản'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const payload = await buildQrPayload(lang, i18n);
    await interactionOrMessage.reply(payload);
  }
};