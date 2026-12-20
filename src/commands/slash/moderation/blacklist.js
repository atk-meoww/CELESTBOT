'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const Blacklist = require('../../../models/Blacklist');
module.exports = {
  name: 'blacklist',
  aliases: ['blacklist', 'bl'],
  description: 'blacklist.blacklist_1364',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('blacklist').setDescription('Quản lý danh sách đen (blacklist)').addSubcommand(s => s.setName('add').setDescription('Thêm vào blacklist').addUserOption(o => o.setName('user').setDescription('Người dùng').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do').setRequired(false))).addSubcommand(s => s.setName('remove').setDescription('Xóa khỏi blacklist').addUserOption(o => o.setName('user').setDescription('Người dùng').setRequired(true))).addSubcommand(s => s.setName('list').setDescription('Xem danh sách blacklist')).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guild.id;
    if (!interactionOrMessage.member?.permissions.has('ManageGuild')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "blacklist.blacklist_1372")).setFooter({
          text: i18n.get(lang, "blacklist.blacklist_1373")
        })],
        flags: 64
      });
    }
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || '').toLowerCase();
    if (sub === 'add') {
      let targetUser, reason;
      if (isSlash) {
        targetUser = interactionOrMessage.options.getUser('user');
        reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "blacklist.blacklist_1374");
      } else {
        const userId = args[1]?.replace(/[<@!>]/g, '');
        targetUser = userId ? await client.users.fetch(userId).catch(() => null) : null;
        reason = args.slice(2).join(' ') || i18n.get(lang, "blacklist.blacklist_1375");
      }
      if (!targetUser) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "blacklist.blacklist_1376"))]
      });
      try {
        await Blacklist.create({
          userId: targetUser.id,
          guildId,
          reason,
          addedBy: actor.id
        });
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setTitle(i18n.get(lang, "blacklist.blacklist_1377")).addFields({
            name: i18n.get(lang, "blacklist.blacklist_1378"),
            value: `${targetUser} (\`${targetUser.id}\`)`,
            inline: true
          }, {
            name: i18n.get(lang, "blacklist.blacklist_1379"),
            value: reason,
            inline: true
          }, {
            name: i18n.get(lang, "blacklist.blacklist_1380"),
            value: `${actor}`,
            inline: true
          }).setFooter({
            text: i18n.get(lang, "blacklist.blacklist_1381")
          }).setTimestamp()]
        });
      } catch {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "blacklist.blacklist_1382"))]
        });
      }
    }
    if (sub === 'remove') {
      let targetUser;
      if (isSlash) {
        targetUser = interactionOrMessage.options.getUser('user');
      } else {
        const userId = args[1]?.replace(/[<@!>]/g, '');
        targetUser = userId ? await client.users.fetch(userId).catch(() => null) : null;
      }
      if (!targetUser) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "blacklist.blacklist_1383"))]
      });
      const deleted = await Blacklist.destroy({
        where: {
          userId: targetUser.id,
          guildId
        }
      });
      if (!deleted) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "blacklist.blacklist_1384"))]
      });
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "blacklist.blacklist_1385") + targetUser.username + i18n.get(lang, "blacklist.blacklist_1386")).setFooter({
          text: i18n.get(lang, "blacklist.blacklist_1387")
        })]
      });
    }
    if (!sub || sub === 'list') {
      const list = await Blacklist.findAll({
        where: {
          guildId
        },
        limit: 25
      });
      if (!list.length) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x7B2FBE).setDescription(i18n.get(lang, "blacklist.blacklist_1388")).setFooter({
          text: i18n.get(lang, "blacklist.blacklist_1389")
        })]
      });
      const lines = [];
      for (const entry of list) {
        const user = await client.users.fetch(entry.userId).catch(() => null);
        const name = user ? user.username : entry.userId;
        lines.push('**' + (lines.length + 1) + '.** `' + name + '` — ' + (entry.reason || 'N/A'));
      }
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setTitle('🚫 Blacklist').setDescription(lines.join('\n')).setFooter({
          text: list.length + i18n.get(lang, "blacklist.blacklist_1390")
        }).setTimestamp()]
      });
    }
  }
};