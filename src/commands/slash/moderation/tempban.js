'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  sendLog,
  formatDuration,
  parseDuration
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
module.exports = {
  name: 'tempban',
  data: new SlashCommandBuilder().setName('tempban').setDescription('Ban user có thời hạn').addUserOption(option => option.setName('user').setDescription('Người cần tempban').setRequired(true)).addStringOption(option => option.setName('duration').setDescription('Thời gian (VD: 10m, 1h, 1d)').setRequired(true)).addStringOption(option => option.setName('reason').setDescription('Lý do tempban').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const user = interaction.options.getUser('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || i18n.get(lang, "tempban.tempban_1540");
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!target) return interaction.reply({
      content: i18n.get(lang, "tempban.tempban_1541"),
      flags: 64
    });
    if (!target.bannable) return interaction.reply({
      content: i18n.get(lang, "tempban.tempban_1542"),
      flags: 64
    });
    let durationMs;
    try {
      durationMs = parseDuration(durationStr);
    } catch {
      return interaction.reply({
        content: i18n.get(lang, "tempban.tempban_1543"),
        flags: 64
      });
    }
    try {
      await target.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "tempban.tempban_1544", {
          param0: interaction.guild.name,
          param1: formatDuration(durationMs),
          param2: reason,
          param3: interaction.user.username
        }))]
      });
    } catch {}
    await interaction.guild.members.ban(target.id, {
      reason: `${interaction.user.tag}: ${reason}`
    });
    const expiresAt = new Date(Date.now() + durationMs);
    await ModLog.create({
      guildId: interaction.guild.id,
      userId: target.id,
      moderatorId: interaction.user.id,
      action: 'TEMPBAN',
      reason: reason,
      duration: durationMs,
      expiresAt: expiresAt,
      active: true
    });
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã tempban ${targetMember.user.username}\n\nNgười dùng: ${targetMember}\nLý do: ${reason}\nBởi: ${message.author}`);
    await interaction.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};