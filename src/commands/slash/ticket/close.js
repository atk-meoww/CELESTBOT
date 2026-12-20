'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  closeTicket
} = require('../../../utils/ticketManager');
const Ticket = require('../../../models/Ticket');
module.exports = {
  name: 'close',
  aliases: ['tc', 'closeticket'],
  description: 'close.close_2017',
  category: 'Ticket',
  cooldown: 5,
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('close').setDescription('Đóng ticket hiện tại').setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const channel = interactionOrMessage.channel;
    const {
      Op
    } = require('sequelize');
    let ticket = await Ticket.findOne({
      where: {
        channelId: channel.id,
        status: {
          [Op.ne]: 'closed'
        }
      }
    });
    if (!ticket && !channel.name.startsWith('ticket-')) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "close.close_2019")).setFooter({
        text: i18n.get(lang, "close.close_2020")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const { canCloseTicket } = require('../../../utils/ticketManager');
    const canClose = (ticket && ticket.userId === actor.id) || canCloseTicket(member);
    if (!canClose) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "close.close_2021")).setFooter({
        text: i18n.get(lang, "close.close_2022")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    if (isSlash) await interactionOrMessage.reply({
      content: i18n.get(lang, "close.close_2023"),
      flags: 0
    });else await interactionOrMessage.reply(i18n.get(lang, "close.close_2024"));
    try {
      await closeTicket(channel, actor, client, ticket);
    } catch (err) {
      console.error('[close] Error:', err);
    }
  }
};