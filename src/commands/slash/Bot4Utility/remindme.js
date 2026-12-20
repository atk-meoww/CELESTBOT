'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Reminders = require('../../../models/Reminders');
const ms = require('ms');
module.exports = {
  name: 'remindme',
  aliases: ['remind'],
  category: 'Bot4Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('remindme').setDescription('Đặt lịch nhắc nhở').addStringOption(option => option.setName('time').setDescription('Thời gian (vd: 10m, 2h, 1d)').setRequired(true)).addStringOption(option => option.setName('content').setDescription('Nội dung cần nhắc').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let timeStr = '';
    let content = '';
    if (isSlash) {
      timeStr = interaction.options.getString('time');
      content = interaction.options.getString('content');
    } else {
      if (args.length < 2) return interaction.reply(i18n.get(lang, "remindme.remindme_616"));
      timeStr = args[0];
      content = args.slice(1).join(' ');
    }
    const duration = ms(timeStr);
    if (!duration || duration < 60000) {
      return isSlash ? interaction.reply({
        content: i18n.get(lang, "remindme.remindme_617"),
        flags: 64
      }) : interaction.reply(i18n.get(lang, "remindme.remindme_618"));
    }
    try {
      const remindAt = new Date(Date.now() + duration);
      const user = isSlash ? interaction.user : interaction.author;
      const channel = interaction.channel;
      await Reminders.create({
        userId: user.id,
        guildId: interaction.guild.id,
        channelId: channel.id,
        content: content,
        remindAt: remindAt
      });
      const embed = new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "remindme.remindme_619", {
        param0: Math.floor(remindAt.getTime() / 1000)
      })).setFooter({
        text: i18n.get(lang, "remindme.remindme_620")
      });
      return isSlash ? interaction.reply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error('[RemindMe] Error:', err);
      return isSlash ? interaction.reply({
        content: i18n.get(lang, "remindme.remindme_621"),
        flags: 64
      }) : interaction.reply(i18n.get(lang, "remindme.remindme_622"));
    }
  }
};