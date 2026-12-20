'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
module.exports = {
  name: 'slowmode',
  aliases: ['slowmode', 'slow'],
  description: 'slowmode.slowmode_1511',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('slowmode').setDescription('🐌 Cấu hình chế độ chậm cho kênh').addIntegerOption(o => o.setName('seconds').setDescription('Thời gian chờ (giây). 0 = tắt').setRequired(true).setMinValue(0).setMaxValue(21600)).addChannelOption(o => o.setName('channel').setDescription('Kênh (mặc định: kênh hiện tại)').setRequired(false)).addStringOption(o => o.setName('reason').setDescription('Lý do').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    if (!interactionOrMessage.member?.permissions.has('ManageChannels')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "slowmode.slowmode_1516")).setFooter({
          text: i18n.get(lang, "slowmode.slowmode_1517")
        })],
        flags: 64
      });
    }
    let seconds, channel, reason;
    if (isSlash) {
      seconds = interactionOrMessage.options.getInteger('seconds');
      channel = interactionOrMessage.options.getChannel('channel') || interactionOrMessage.channel;
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "slowmode.slowmode_1518");
    } else {
      seconds = parseInt(args[0]);
      channel = interactionOrMessage.mentions.channels.first() || interactionOrMessage.channel;
      reason = args.slice(1).join(' ') || i18n.get(lang, "slowmode.slowmode_1519");
      if (isNaN(seconds)) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "slowmode.slowmode_1520"))]
      });
    }
    try {
      await channel.setRateLimitPerUser(seconds, reason);
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã slowmode ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "slowmode.slowmode_1525") + err.message + '`')]
      });
    }
  }
};