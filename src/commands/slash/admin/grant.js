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
  name: 'grant',
  aliases: ['grant', 'verify', 'xacminh'],
  description: 'grant.grant_126',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('grant').setDescription('✅ Admin: Cấp quyền xác minh cho người dùng').addUserOption(o => o.setName('user').setDescription('Người dùng cần xác minh').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role xác minh (mặc định: Member role)').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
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
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "grant.grant_130")).setFooter({
          text: i18n.get(lang, "grant.grant_131")
        })]
      });
    }
    let targetUser, role;
    if (isSlash) {
      targetUser = interactionOrMessage.options.getUser('user');
      role = interactionOrMessage.options.getRole('role');
    } else {
      const userId = args[0]?.replace(/[<@!>]/g, '');
      targetUser = userId ? await client.users.fetch(userId).catch(() => null) : null;
      const roleId = args[1]?.replace(/[<@&>]/g, '');
      role = roleId ? guild.roles.cache.get(roleId) : null;
    }
    if (!targetUser) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "grant.grant_132"))]
    });
    if (!role) {
      const memberRoleId = process.env.MEMBER_ROLE_ID;
      if (memberRoleId) role = guild.roles.cache.get(memberRoleId);
    }
    if (!role) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "grant.grant_133"))]
    });
    const member = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!member) return sendReply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "grant.grant_134"))]
    });
    if (member.roles.cache.has(role.id)) {
      return sendReply({
        embeds: [new EmbedBuilder().setColor(0xFFA502).setDescription(i18n.get(lang, "grant.grant_135"))]
      });
    }
    try {
      await member.roles.add(role, i18n.get(lang, "grant.grant_136") + actor.username);
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "grant.grant_137")).setDescription(targetUser.toString() + i18n.get(lang, "grant.grant_138") + role.toString() + '!').addFields({
        name: i18n.get(lang, "grant.grant_139"),
        value: targetUser.toString(),
        inline: true
      }, {
        name: '🏷️ Role',
        value: role.toString(),
        inline: true
      }, {
        name: i18n.get(lang, "grant.grant_140"),
        value: actor.toString(),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "grant.grant_141")
      }).setTimestamp();
      return sendReply({
        embeds: [embed]
      });
    } catch (err) {
      return sendReply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "grant.grant_142") + err.message + '`')]
      });
    }
  }
};