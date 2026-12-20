'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
module.exports = {
  name: 'removerole',
  aliases: ['removerole', 'takerole'],
  description: 'removerole.removerole_1491',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('removerole').setDescription('➖ Gỡ role khỏi người dùng').addUserOption(o => o.setName('user').setDescription('Người dùng').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role cần gỡ').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    if (!interactionOrMessage.member?.permissions.has('ManageRoles')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1496")).setFooter({
          text: i18n.get(lang, "removerole.removerole_1497")
        })],
        flags: 64
      });
    }
    let targetUser, role, reason;
    if (isSlash) {
      targetUser = interactionOrMessage.options.getUser('user');
      role = interactionOrMessage.options.getRole('role');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "removerole.removerole_1498");
    } else {
      const userId = args[0]?.replace(/[<@!>]/g, '');
      const roleId = args[1]?.replace(/[<@&>]/g, '');
      if (!userId || !roleId) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1499"))]
      });
      targetUser = await client.users.fetch(userId).catch(() => null);
      role = guild.roles.cache.get(roleId);
      reason = args.slice(2).join(' ') || i18n.get(lang, "removerole.removerole_1500");
    }
    if (!targetUser) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1501"))]
    });
    if (!role) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1502"))]
    });
    const member = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!member) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1503"))]
    });
    if (!member.roles.cache.has(role.id)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1504"))]
      });
    }
    if (role.position >= guild.members.me.roles.highest.position) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1505"))]
      });
    }
    try {
      await member.roles.remove(role, reason);
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã removerole ${targetUser.user.username}\n\nNgười dùng: ${targetUser}\nLý do: ${reason}\nBởi: ${message.author}`);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "removerole.removerole_1510") + err.message + '`')]
      });
    }
  }
};