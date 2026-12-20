'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const Warn = require('../../../models/Warn');
module.exports = {
  name: 'unwarn',
  description: 'unwarn.unwarn_1599',
  category: 'Moderation',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('unwarn').setDescription('Gỡ warn theo ID (số)').addIntegerOption(o => o.setName('warnid').setDescription('ID của warn cần gỡ').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    const warnId = isSlash ? interactionOrMessage.options.getInteger('warnid') : parseInt(args[0]);
    if (!warnId) return interactionOrMessage.reply(i18n.get(lang, "unwarn.unwarn_1602"));
    const warn = await Warn.findOne({
      where: {
        id: warnId,
        guildId: guild.id,
        active: true
      }
    });
    if (!warn) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unwarn.unwarn_1603")).setFooter({
        text: i18n.get(lang, "unwarn.unwarn_1604")
      })],
      flags: 64
    });
    await warn.update({
      active: false
    });
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã gỡ cảnh cáo ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};