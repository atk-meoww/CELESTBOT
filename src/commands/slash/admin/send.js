'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'send',
  aliases: ['send', 'say'],
  description: 'send.send_199',
  category: 'Admin',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('send').setDescription('📨 Gửi tin nhắn vào kênh (Admin)').addStringOption(o => o.setName('message').setDescription('Nội dung tin nhắn').setRequired(true)).addChannelOption(o => o.setName('channel').setDescription('Kênh gửi (mặc định: kênh hiện tại)').setRequired(false)).addBooleanOption(o => o.setName('embed').setDescription('Gửi dưới dạng embed?').setRequired(false)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions.has('ManageMessages')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "send.send_204")).setFooter({
          text: i18n.get(lang, "send.send_205")
        })],
        flags: 64
      });
    }
    let content, channel, asEmbed;
    if (isSlash) {
      content = interactionOrMessage.options.getString('message');
      channel = interactionOrMessage.options.getChannel('channel') || interactionOrMessage.channel;
      asEmbed = interactionOrMessage.options.getBoolean('embed') || false;
    } else {
      content = args.join(' ');
      channel = interactionOrMessage.mentions.channels.first() || interactionOrMessage.channel;
      if (interactionOrMessage.mentions.channels.first()) {
        content = content.replace(/<#\d+>/g, '').trim();
      }
      asEmbed = false;
    }
    if (!content) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "send.send_206"))]
    });
    try {
      if (asEmbed) {
        await channel.send({
          embeds: [new EmbedBuilder().setColor(0x7B2FBE).setDescription(content).setFooter({
            text: i18n.get(lang, "send.send_207")
          })]
        });
      } else {
        await channel.send(content);
      }
      if (isSlash) {
        await interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "send.send_208") + channel + '!').setFooter({
            text: i18n.get(lang, "send.send_209")
          })],
          flags: 64
        });
      } else {
        await interactionOrMessage.delete().catch(() => {});
      }
    } catch (err) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "send.send_210") + err.message + '`')]
      });
    }
  }
};