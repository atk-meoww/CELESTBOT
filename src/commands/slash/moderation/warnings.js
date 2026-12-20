'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  getMember
} = require('../../../handlers/utils');
const Warn = require('../../../models/Warn');
module.exports = {
  name: 'warnings',
  aliases: ['warns', 'warnlist'],
  description: 'warnings.warnings_1622',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('warnings').setDescription('Xem lịch sử warn của user').addUserOption(o => o.setName('user').setDescription('User cần xem').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    let userId;
    if (isSlash) {
      const target = interactionOrMessage.options.getMember('user') || interactionOrMessage.options.getUser('user');
      userId = target?.id || target?.user?.id;
    } else {
      if (!args[0]) return interactionOrMessage.reply(i18n.get(lang, "warnings.warnings_1625"));
      const m = await getMember(guild, args[0]);
      userId = m?.id;
    }
    if (!userId) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "warnings.warnings_1626")).setFooter({
        text: i18n.get(lang, "warnings.warnings_1627")
      })],
      flags: 64
    });
    const warns = await Warn.findAll({
      where: {
        guildId: guild.id,
        userId,
        active: true
      },
      order: [['createdAt', 'DESC']],
      limit: 25
    });
    if (!warns.length) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "warnings.warnings_1628", {
        param0: userId
      })).setFooter({
        text: i18n.get(lang, "warnings.warnings_1629")
      })]
    });
    const warnList = warns.map((w, i) => `**${i + 1}.** ID:\`${w.id}\`\n📝 ${w.reason}\n👮 <@${w.moderatorId}> — <t:${Math.floor(new Date(w.createdAt).getTime() / 1000)}:R>`).join('\n\n');
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã warnings ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};