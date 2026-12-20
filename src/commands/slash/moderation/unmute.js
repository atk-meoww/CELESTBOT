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
module.exports = {
  name: 'unmute',
  description: 'unmute.unmute_1586',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('unmute').setDescription('Gỡ timeout/mute cho một thành viên').addUserOption(o => o.setName('user').setDescription('User cần unmute').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do unmute')).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let targetMember, reason;
    if (isSlash) {
      targetMember = interactionOrMessage.options.getMember('user');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "unmute.unmute_1590");
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "unmute.unmute_1591"));
      targetMember = await getMember(guild, args[0]);
      reason = args.slice(1).join(' ') || i18n.get(lang, "unmute.unmute_1592");
    }
    if (!targetMember) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unmute.unmute_1593")).setFooter({
        text: i18n.get(lang, "unmute.unmute_1594")
      })],
      flags: 64
    });
    if (!targetMember.isCommunicationDisabled()) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unmute.unmute_1595")).setFooter({
        text: i18n.get(lang, "unmute.unmute_1596")
      })],
      flags: 64
    });
    await targetMember.timeout(null, `${actor.tag}: ${reason}`);
    await ModLog.create({
      guildId: guild.id,
      userId: targetMember.id,
      moderatorId: actor.id,
      action: 'UNMUTE',
      reason
    });
    await ModLog.update({
      active: false
    }, {
      where: {
        guildId: guild.id,
        userId: targetMember.id,
        action: 'TEMPMUTE',
        active: true
      }
    });
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã unmute ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};