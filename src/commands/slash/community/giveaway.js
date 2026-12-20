'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  isAdmin,
  formatDuration
} = require('../../../handlers/utils');
const {
  parseDuration
} = require('../../../utils/parseDuration');
const Giveaway = require('../../../models/Giveaway');
const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
module.exports = {
  name: 'giveaway',
  aliases: ['gw'],
  description: 'giveaway.giveaway_769',
  category: 'Community',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('giveaway').setDescription('Tạo giveaway').addStringOption(o => o.setName('prize').setDescription('Giải thưởng').setRequired(true)).addStringOption(o => o.setName('duration').setDescription('Thời gian (1m,1h,1d)').setRequired(true)).addIntegerOption(o => o.setName('winners').setDescription('Số người thắng (mặc định 1)').setMinValue(1).setMaxValue(20)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "giveaway.giveaway_774")).setFooter({
          text: i18n.get(lang, "giveaway.giveaway_775")
        })],
        flags: 64
      });
    }
    let prize, durationStr, winnerCount;
    if (isSlash) {
      prize = interactionOrMessage.options.getString('prize');
      durationStr = interactionOrMessage.options.getString('duration');
      winnerCount = interactionOrMessage.options.getInteger('winners') || 1;
    } else {
      if (args.length < 2) return interactionOrMessage.reply(i18n.get(lang, "giveaway.giveaway_776"));
      durationStr = args[0];
      winnerCount = parseInt(args[1]) || 1;
      prize = args.slice(2).join(' ');
      if (!prize) return interactionOrMessage.reply(i18n.get(lang, "giveaway.giveaway_777"));
    }
    let durationMs;
    try {
      durationMs = parseDuration(durationStr);
    } catch (e) {
      return interactionOrMessage.reply({
        content: `❌ ${e.message}`,
        flags: 64
      });
    }
    const endsAt = new Date(Date.now() + durationMs);
    const enterBtn = new ButtonBuilder().setStyle(ButtonStyle.Primary).setLabel('🎉 Tham Gia').setCustomId('PLACEHOLDER_MSG_ID');
    const row = new ActionRowBuilder().addComponents(enterBtn);
    const embed = new EmbedBuilder().setColor('#F9CA24').setTitle('🎉 GIVEAWAY!').setDescription(`**${prize}**`).addFields({
      name: i18n.get(lang, "giveaway.giveaway_778"),
      value: `<t:${Math.floor(endsAt.getTime() / 1000)}:R>`,
      inline: true
    }, {
      name: i18n.get(lang, "giveaway.giveaway_779"),
      value: `${winnerCount}`,
      inline: true
    }, {
      name: i18n.get(lang, "giveaway.giveaway_780"),
      value: actor.toString(),
      inline: true
    }, {
      name: '👥 Tham gia',
      value: i18n.get(lang, "giveaway.giveaway_781"),
      inline: true
    }).setFooter({
      text: i18n.get(lang, "giveaway.giveaway_782")
    }).setTimestamp(endsAt);
    const channel = interactionOrMessage.channel;
    if (isSlash) await interactionOrMessage.reply({
      content: i18n.get(lang, "giveaway.giveaway_783"),
      flags: 64
    });
    const msg = await channel.send({
      embeds: [embed],
      components: [row]
    });
    const realBtn = new ButtonBuilder().setStyle(ButtonStyle.Primary).setLabel('🎉 Tham Gia').setCustomId(`giveaway_enter_${msg.id}`);
    await msg.edit({
      components: [new ActionRowBuilder().addComponents(realBtn)]
    });
    await Giveaway.create({
      guildId: channel.guild.id,
      channelId: channel.id,
      messageId: msg.id,
      prize,
      winnerCount,
      duration: durationMs,
      endsAt,
      hostId: actor.id,
      ended: false,
      participants: [],
      winners: []
    });
  }
};