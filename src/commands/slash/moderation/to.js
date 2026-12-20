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
  name: 'to',
  data: new SlashCommandBuilder().setName('to').setDescription('Mute/Timeout user').addUserOption(option => option.setName('user').setDescription('Người cần mute').setRequired(true)).addStringOption(option => option.setName('duration').setDescription('Thời gian (VD: 10m, 1h, 1d)').setRequired(true)).addStringOption(option => option.setName('reason').setDescription('Lý do mute').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const user = interaction.options.getUser('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || i18n.get(lang, "to.to_1551");
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!target) return interaction.reply({
      content: i18n.get(lang, "to.to_1552"),
      flags: 64
    });
    if (!target.moderatable) return interaction.reply({
      content: i18n.get(lang, "to.to_1553"),
      flags: 64
    });
    let durationMs;
    try {
      durationMs = parseDuration(durationStr);
    } catch {
      return interaction.reply({
        content: i18n.get(lang, "to.to_1554"),
        flags: 64
      });
    }
    const MAX = 28 * 24 * 60 * 60 * 1000;
    if (durationMs > MAX) durationMs = MAX;
    try {
      await target.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "to.to_1555", {
          param0: interaction.guild.name,
          param1: formatDuration(durationMs),
          param2: reason,
          param3: interaction.user.username
        }))]
      });
    } catch {}
    await target.timeout(durationMs, `${interaction.user.tag}: ${reason}`);
    const expiresAt = new Date(Date.now() + durationMs);
    await ModLog.create({
      guildId: interaction.guild.id,
      userId: target.id,
      moderatorId: interaction.user.id,
      action: 'TEMPMUTE',
      reason,
      duration: durationMs,
      expiresAt,
      active: true
    });
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã timeout ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await interaction.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};