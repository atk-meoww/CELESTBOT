'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  addUserToTicket
} = require('../../../utils/ticketManager');
const {
  getMember
} = require('../../../handlers/utils');
module.exports = {
  name: 'tadd',
  aliases: ['ticketadd'],
  description: 'add.add_2008',
  category: 'Ticket',
  cooldown: 3,
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('tadd').setDescription('Thêm người dùng vào ticket hiện tại').addUserOption(o => o.setName('user').setDescription('User cần thêm').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    let targetMember;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "add.add_2011"));
      targetMember = await getMember(interactionOrMessage.guild, args[0]);
    }
    if (!targetMember) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "add.add_2012")).setFooter({
        text: i18n.get(lang, "add.add_2013")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    try {
      await addUserToTicket(interactionOrMessage.channel, targetMember.user);
      const successEmbed = new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "add.add_2014", {
        param0: targetMember
      })).setFooter({
        text: i18n.get(lang, "add.add_2015")
      });
      isSlash ? interactionOrMessage.reply({
        embeds: [successEmbed]
      }) : interactionOrMessage.reply({
        embeds: [successEmbed]
      });
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(`❌ ${err.message}`).setFooter({
        text: i18n.get(lang, "add.add_2016")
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