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
  name: 'kick',
  description: 'kick.kick_1403',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('kick').setDescription('Kick một thành viên').addUserOption(o => o.setName('user').setDescription('User cần kick').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do kick')).setDefaultMemberPermissions(PermissionFlagsBits.KickMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let targetMember, reason;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "kick.kick_1407");
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "kick.kick_1408"));
      targetMember = await getMember(guild, args[0]);
      reason = args.slice(1).join(' ') || i18n.get(lang, "kick.kick_1409");
    }
    if (!targetMember) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "kick.kick_1410")).setFooter({
        text: i18n.get(lang, "kick.kick_1411")
      })],
      flags: 64
    });
    if (!targetMember.kickable) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "kick.kick_1412")).setFooter({
        text: i18n.get(lang, "kick.kick_1413")
      })],
      flags: 64
    });
    try {
      await targetMember.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "kick.kick_1414", {
          param0: guild.name,
          param1: reason,
          param2: actor.username
        }))]
      });
    } catch {}
    await targetMember.kick(`${actor.tag}: ${reason}`);
    await ModLog.create({
      guildId: guild.id,
      userId: targetMember.id,
      moderatorId: actor.id,
      action: 'KICK',
      reason
    });
    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã kick ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};