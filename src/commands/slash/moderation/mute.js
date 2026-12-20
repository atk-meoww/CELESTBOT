'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  getMember,
  sendLog,
  formatDuration
} = require('../../../handlers/utils');
const {
  parseDuration
} = require('../../../utils/parseDuration');
const ModLog = require('../../../models/ModLog');
module.exports = {
  name: 'mute',
  aliases: ['timeout', 'to'],
  description: 'mute.mute_1465',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('mute').setDescription('Mute (timeout) một thành viên').addUserOption(o => o.setName('user').setDescription('User cần mute').setRequired(true)).addStringOption(o => o.setName('duration').setDescription('Thời gian (10m,1h,1d) mặc định 10m')).addStringOption(o => o.setName('reason').setDescription('Lý do mute')).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let targetMember, durationStr, reason;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
      durationStr = interactionOrMessage.options.getString('duration') || '10m';
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "mute.mute_1470");
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "mute.mute_1471"));
      targetMember = await getMember(guild, args[0]);
      durationStr = args[1] && /^\d+[smhdw]$/i.test(args[1]) ? args[1] : '10m';
      reason = args[1] && /^\d+[smhdw]$/i.test(args[1]) ? args.slice(2).join(' ') || i18n.get(lang, "mute.mute_1472") : args.slice(1).join(' ') || i18n.get(lang, "mute.mute_1473");
    }
    if (!targetMember) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "mute.mute_1474")).setFooter({
        text: i18n.get(lang, "mute.mute_1475")
      })],
      flags: 64
    });
    if (!targetMember.moderatable) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "mute.mute_1476")).setFooter({
        text: i18n.get(lang, "mute.mute_1477")
      })],
      flags: 64
    });
    let durationMs;
    try {
      durationMs = parseDuration(durationStr);
    } catch {
      durationMs = 10 * 60 * 1000;
    }
    const MAX = 28 * 24 * 60 * 60 * 1000;
    if (durationMs > MAX) durationMs = MAX;
    try {
      await targetMember.send({
        embeds: [new EmbedBuilder()
          .setColor('#F1C40F')
          .setTitle(`Bạn đã bị mute tại ${guild.name}`)
          .setDescription(`Thời gian: ${formatDuration(durationMs)}\nLý do: ${reason}\nBởi: ${actor.username}`)
        ]
      });
    } catch {}
    await targetMember.timeout(durationMs, `${actor.tag}: ${reason}`);
    const expiresAt = new Date(Date.now() + durationMs);
    await ModLog.create({
      guildId: guild.id,
      userId: targetMember.id,
      moderatorId: actor.id,
      action: 'TEMPMUTE',
      reason,
      duration: durationMs,
      expiresAt,
      active: true
    });
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã mute ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${actor}`);
    
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};