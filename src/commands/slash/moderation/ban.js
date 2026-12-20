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
  name: 'ban',
  aliases: ['ban'],
  description: 'ban.ban_1348',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('ban').setDescription('Ban một thành viên').addUserOption(o => o.setName('user').setDescription('User cần ban').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do ban')).addStringOption(o => o.setName('duration').setDescription('Thời gian (7d, 24h) — trống = vĩnh viễn')).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let targetMember, reason, durationStr;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "ban.ban_1353");
      durationStr = interactionOrMessage.options.getString('duration');
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "ban.ban_1354"));
      targetMember = await getMember(guild, args[0]);
      reason = args.slice(1).join(' ') || i18n.get(lang, "ban.ban_1355");
      durationStr = null;
    }
    if (!targetMember) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "ban.ban_1356")).setFooter({
        text: i18n.get(lang, "ban.ban_1357")
      })],
      flags: 64
    });
    if (!targetMember.bannable) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "ban.ban_1358")).setFooter({
        text: i18n.get(lang, "ban.ban_1359")
      })],
      flags: 64
    });
    try {
      await targetMember.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "ban.ban_1360", {
          param0: guild.name,
          param1: reason,
          param2: actor.username
        }))]
      });
    } catch {}
    let durationMs = null;
    if (durationStr) {
      try {
        durationMs = parseDuration(durationStr);
      } catch {}
    }
    await targetMember.ban({
      reason: `${actor.tag}: ${reason}`,
      deleteMessageSeconds: 604800
    });
    const action = durationMs ? 'TEMPBAN' : 'BAN';
    const expiresAt = durationMs ? new Date(Date.now() + durationMs) : null;
    await ModLog.create({
      guildId: guild.id,
      userId: targetMember.id,
      moderatorId: actor.id,
      action,
      reason,
      duration: durationMs,
      expiresAt,
      active: true
    });
    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã ban ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};