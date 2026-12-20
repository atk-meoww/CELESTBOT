'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  getMember
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
module.exports = {
  name: 'modlog',
  aliases: ['history', 'modhistory'],
  description: 'modlog.modlog_1456',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('modlog').setDescription('Xem lịch sử moderation của user').addUserOption(o => o.setName('user').setDescription('User cần xem').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    let userId;
    if (isSlash) {
      const t = interactionOrMessage.options.getMember('user') || interactionOrMessage.options.getUser('user');
      userId = t?.id || t?.user?.id;
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "modlog.modlog_1459"));
      const m = await getMember(guild, args[0]);
      userId = m?.id;
    }
    if (!userId) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "modlog.modlog_1460")).setFooter({
        text: i18n.get(lang, "modlog.modlog_1461")
      })],
      flags: 64
    });
    const logs = await ModLog.findAll({
      where: {
        guildId: guild.id,
        userId
      },
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    if (!logs.length) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "modlog.modlog_1462", {
        param0: userId
      })).setFooter({
        text: i18n.get(lang, "modlog.modlog_1463")
      })]
    });
    const logList = logs.map((l, i) => `**${i + 1}.** \`${l.action}\` — <t:${Math.floor(new Date(l.createdAt).getTime() / 1000)}:R>\n👮 <@${l.moderatorId}> | 📝 ${l.reason}`).join('\n\n');
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã modlog ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};