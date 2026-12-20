'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  getMember,
  sendLog
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
const Warn = require('../../../models/Warn');
const GuildConfig = require('../../../models/GuildConfig');
module.exports = {
  name: 'warn',
  description: 'warn.warn_1608',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('warn').setDescription('Cảnh cáo một thành viên').addUserOption(o => o.setName('user').setDescription('User cần cảnh cáo').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let targetMember, reason;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
      reason = interactionOrMessage.options.getString('reason');
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "warn.warn_1612"));
      targetMember = await getMember(guild, args[0]);
      reason = args.slice(1).join(' ');
      if (!reason) return interactionOrMessage.reply(i18n.get(lang, "warn.warn_1613"));
    }
    if (!targetMember) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "warn.warn_1614")).setFooter({
        text: i18n.get(lang, "warn.warn_1615")
      })],
      flags: 64
    });
    const {
      Op
    } = require('sequelize');
    await Warn.create({
      guildId: guild.id,
      userId: targetMember.id,
      moderatorId: actor.id,
      reason
    });
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const warnCount = await Warn.count({
      where: {
        guildId: guild.id,
        userId: targetMember.id,
        active: true,
        createdAt: {
          [Op.gte]: thirtyDaysAgo
        }
      }
    });
    try {
      await targetMember.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "warn.warn_1616", {
          param0: guild.name,
          param1: reason,
          param2: actor.username,
          param3: warnCount
        }))]
      });
    } catch {}
    const gc = await GuildConfig.findOne({
      where: {
        guildId: guild.id
      }
    });
    const escalation = gc?.warnEscalation?.length ? gc.warnEscalation : [{
      count: 3,
      action: 'mute',
      duration: 3600000
    }, {
      count: 5,
      action: 'mute',
      duration: 86400000
    }];
    const rule = escalation.find(r => r.count === warnCount);
    let escalationMsg = '';
    if (rule && targetMember.moderatable) {
      if (rule.action === 'mute') {
        await targetMember.timeout(rule.duration, `Auto-mute: ${warnCount} warns`).catch(() => {});
        escalationMsg = i18n.get(lang, "warn.warn_1617", {
          param0: Math.floor(rule.duration / 60000),
          param1: warnCount
        });
      } else if (rule.action === 'kick') {
        await targetMember.kick(`Auto-kick: ${warnCount} warns`).catch(() => {});
        escalationMsg = i18n.get(lang, "warn.warn_1618", {
          param0: warnCount
        });
      }
    }
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã cảnh cáo ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};