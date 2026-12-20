'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  sendLog
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
module.exports = {
  name: 'unban',
  description: 'unban.unban_1559',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('unban').setDescription('Gỡ ban cho user theo ID').addStringOption(o => o.setName('userid').setDescription('User ID cần unban').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do unban')).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    let userId, reason;
    if (isSlash) {
      userId = interactionOrMessage.options.getString('userid');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "unban.unban_1563");
    } else {
      userId = args[0];
      reason = args.slice(1).join(' ') || i18n.get(lang, "unban.unban_1564");
    }
    if (!userId || !/^\d+$/.test(userId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unban.unban_1565")).setFooter({
          text: i18n.get(lang, "unban.unban_1566")
        })],
        flags: 64
      });
    }
    try {
      const ban = await guild.bans.fetch(userId).catch(() => null);
      if (!ban) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unban.unban_1567")).setFooter({
          text: i18n.get(lang, "unban.unban_1568")
        })],
        flags: 64
      });
      await guild.bans.remove(userId, `${actor.tag}: ${reason}`);
      await ModLog.create({
        guildId: guild.id,
        userId,
        moderatorId: actor.id,
        action: 'UNBAN',
        reason
      });
      const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã unban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${actor}`);
      isSlash ? await interactionOrMessage.reply({
        embeds: [embed]
      }) : await interactionOrMessage.reply({
        embeds: [embed]
      });
      await sendLog(client, embed);
    } catch (err) {
      interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unban.unban_1571", {
          param0: err.message
        })).setFooter({
          text: i18n.get(lang, "unban.unban_1572")
        })],
        flags: 64
      });
    }
  }
};