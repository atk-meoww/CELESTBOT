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
  name: 'softban',
  data: new SlashCommandBuilder().setName('softban').setDescription('Ban và unban ngay lập tức để xóa tin nhắn').addUserOption(option => option.setName('user').setDescription('Người cần softban').setRequired(true)).addStringOption(option => option.setName('reason').setDescription('Lý do softban').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    await interaction.deferReply();
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || i18n.get(lang, "softban.softban_1529");
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!target) return interaction.editReply({
      content: i18n.get(lang, "softban.softban_1530")
    });
    if (!target.bannable) return interaction.editReply({
      content: i18n.get(lang, "softban.softban_1531")
    });
    try {
      await target.send({
        embeds: [new EmbedBuilder().setColor('#FF69B4').setDescription(i18n.get(lang, "softban.softban_1532", {
          param0: interaction.guild.name,
          param1: reason,
          param2: interaction.user.username
        }))]
      });
    } catch {}
    await interaction.guild.members.ban(target.id, {
      deleteMessageSeconds: 7 * 24 * 60 * 60,
      reason: `${interaction.user.tag}: ${reason}`
    });
    await interaction.guild.members.unban(target.id, i18n.get(lang, "softban.softban_1533"));
    await ModLog.create({
      guildId: interaction.guild.id,
      userId: target.id,
      moderatorId: interaction.user.id,
      action: 'SOFTBAN',
      reason: reason,
      active: false
    });
    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã softban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${interaction.user}`);
    await interaction.editReply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};