'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  removeUserFromTicket
} = require('../../../utils/ticketManager');
const {
  getMember
} = require('../../../handlers/utils');
module.exports = {
  name: 'tremove',
  aliases: ['ticketremove'],
  description: 'remove.remove_2025',
  category: 'Ticket',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('tremove').setDescription('Xóa người dùng khỏi ticket hiện tại').addUserOption(o => o.setName('user').setDescription('User cần xóa').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    let targetMember;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "remove.remove_2028"));
      targetMember = await getMember(interactionOrMessage.guild, args[0]);
    }
    if (!targetMember) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "remove.remove_2029")).setFooter({
        text: i18n.get(lang, "remove.remove_2030")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    try {
      await removeUserFromTicket(interactionOrMessage.channel, targetMember.user);
      const successEmbed = new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "remove.remove_2031", {
        param0: targetMember
      })).setFooter({
        text: i18n.get(lang, "remove.remove_2032")
      });
      isSlash ? interactionOrMessage.reply({
        embeds: [successEmbed]
      }) : interactionOrMessage.reply({
        embeds: [successEmbed]
      });
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(`❌ ${err.message}`).setFooter({
        text: i18n.get(lang, "remove.remove_2033")
      });
      isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
  }
};