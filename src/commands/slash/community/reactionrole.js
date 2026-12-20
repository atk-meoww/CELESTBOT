'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits
} = require('discord.js');
module.exports = {
  name: 'reactionrole',
  category: 'Community',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('reactionrole').setDescription('Tạo bảng nhận Role (Reaction Role) bằng nút bấm (Admin only)').addRoleOption(option => option.setName('role').setDescription('Role cần trao').setRequired(true)).addStringOption(option => option.setName('description').setDescription('Mô tả cho bảng nhận Role').setRequired(true)).addStringOption(option => option.setName('emoji').setDescription('Emoji hiển thị trên nút').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({
        content: i18n.get(lang, "reactionrole.reactionrole_788"),
        flags: 64
      });
    }
    const role = interaction.options.getRole('role');
    const desc = interaction.options.getString('description');
    const emoji = interaction.options.getString('emoji') || '✅';
    if (role.position >= interaction.guild.members.me.roles.highest.position) {
      return interaction.reply({
        content: i18n.get(lang, "reactionrole.reactionrole_789"),
        flags: 64
      });
    }
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "reactionrole.reactionrole_790")).setDescription(i18n.get(lang, "reactionrole.reactionrole_791", {
      param0: desc,
      param1: role.toString()
    })).setFooter({
      text: i18n.get(lang, "reactionrole.reactionrole_792")
    });
    const btn = new ButtonBuilder().setCustomId(`rr_toggle_${role.id}`).setLabel(i18n.get(lang, "reactionrole.reactionrole_793", {
      param0: role.name
    })).setStyle(ButtonStyle.Primary).setEmoji(emoji);
    const row = new ActionRowBuilder().addComponents(btn);
    await interaction.reply({
      content: i18n.get(lang, "reactionrole.reactionrole_794"),
      flags: 64
    });
    await interaction.channel.send({
      embeds: [embed],
      components: [row]
    });
  }
};