'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'revoke',
  aliases: ['revoke', 'unverify'],
  description: 'revoke.revoke_161',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('revoke').setDescription('❌ Admin: Thu hồi quyền xác minh').addUserOption(o => o.setName('user').setDescription('Người dùng cần thu hồi').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role xác minh (mặc định: Member role)').setRequired(false)).addStringOption(o => o.setName('reason').setDescription('Lý do').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    if (isSlash) await interactionOrMessage.deferReply();
    const sendReply = data => isSlash ? interactionOrMessage.editReply(data) : interactionOrMessage.reply(data);
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions.has('ManageRoles')) {
      return sendReply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "revoke.revoke_166")).setFooter({
          text: i18n.get(lang, "revoke.revoke_167")
        })]
      });
    }
    let targetUser, role, reason;
    if (isSlash) {
      targetUser = interactionOrMessage.options.getUser('user');
      role = interactionOrMessage.options.getRole('role');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "revoke.revoke_168");
    } else {
      const userId = args[0]?.replace(/[<@!>]/g, '');
      targetUser = userId ? await client.users.fetch(userId).catch(() => null) : null;
      const roleId = args[1]?.replace(/[<@&>]/g, '');
      role = roleId ? guild.roles.cache.get(roleId) : null;
      reason = args.slice(2).join(' ') || i18n.get(lang, "revoke.revoke_169");
    }
    if (!targetUser) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "revoke.revoke_170"))]
    });
    if (!role) {
      const memberRoleId = process.env.MEMBER_ROLE_ID;
      if (memberRoleId) role = guild.roles.cache.get(memberRoleId);
    }
    if (!role) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "revoke.revoke_171"))]
    });
    const member = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!member) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "revoke.revoke_172"))]
    });
    if (!member.roles.cache.has(role.id)) {
      return sendReply({
        embeds: [new EmbedBuilder().setColor(0xFFA502).setDescription(i18n.get(lang, "revoke.revoke_173"))]
      });
    }
    try {
      await member.roles.remove(role, reason + i18n.get(lang, "revoke.revoke_174") + actor.username);
      const embed = new EmbedBuilder().setColor(0xFF4757).setTitle(i18n.get(lang, "revoke.revoke_175")).addFields({
        name: i18n.get(lang, "revoke.revoke_176"),
        value: targetUser.toString(),
        inline: true
      }, {
        name: '🏷️ Role',
        value: role.toString(),
        inline: true
      }, {
        name: i18n.get(lang, "revoke.revoke_177"),
        value: actor.toString(),
        inline: true
      }, {
        name: i18n.get(lang, "revoke.revoke_178"),
        value: reason,
        inline: false
      }).setFooter({
        text: i18n.get(lang, "revoke.revoke_179")
      }).setTimestamp();
      return sendReply({
        embeds: [embed]
      });
    } catch (err) {
      return sendReply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "revoke.revoke_180") + err.message + '`')]
      });
    }
  }
};