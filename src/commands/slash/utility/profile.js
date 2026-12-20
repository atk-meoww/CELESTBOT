'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'profile',
  aliases: ['profile', 'hoso'],
  description: 'profile.profile_136',
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('profile2').setDescription('📊 Xem hồ sơ hoạt động của bạn').addUserOption(o => o.setName('user').setDescription('Người dùng (mặc định: bạn)').setRequired(false)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    let targetUser;
    if (isSlash) {
      targetUser = interactionOrMessage.options.getUser('user') || interactionOrMessage.user;
    } else {
      const userId = args[0]?.replace(/[<@!>]/g, '');
      targetUser = userId ? await client.users.fetch(userId).catch(() => null) : interactionOrMessage.author;
      if (!targetUser) targetUser = interactionOrMessage.author;
    }
    const member = await guild.members.fetch(targetUser.id).catch(() => null);
    const Level = require('../../../models/Level');
    const Economy = require('../../../models/Economy');
    const Warning = require('../../../models/Warning');
    const level = await Level.findOne({
      where: {
        userId: targetUser.id,
        guildId: guild.id
      }
    }).catch(() => null);
    const eco = await Economy.findOne({
      where: {
        userId: targetUser.id,
        guildId: guild.id
      }
    }).catch(() => null);
    const warnings = await Warning.count({
      where: {
        userId: targetUser.id,
        guildId: guild.id
      }
    }).catch(() => 0);
    const xp = level?.xp || 0;
    const lvl = level?.level || 0;
    const needed = lvl * 100 + 100;
    const balance = eco?.balance || 0;
    const bank = eco?.bank || 0;
    const progress = Math.min(Math.round(xp / needed * 10), 10);
    const bar = '█'.repeat(progress) + '░'.repeat(10 - progress);
    const roles = member ? member.roles.cache.filter(r => r.id !== guild.id).sort((a, b) => b.position - a.position).map(r => r.toString()).slice(0, 10).join(', ') || i18n.get(lang, "profile.profile_139") : 'N/A';
    const embed = new EmbedBuilder().setColor(member?.displayHexColor || 0x7B2FBE).setTitle(i18n.get(lang, "profile.profile_140") + targetUser.username).setThumbnail(targetUser.displayAvatarURL({
      size: 256
    })).addFields({
      name: i18n.get(lang, "profile.profile_141"),
      value: targetUser.toString(),
      inline: true
    }, {
      name: '🆔 ID',
      value: '`' + targetUser.id + '`',
      inline: true
    }, {
      name: '📅 Tham gia',
      value: member ? '<t:' + Math.floor(member.joinedTimestamp / 1000) + ':R>' : 'N/A',
      inline: true
    }, {
      name: i18n.get(lang, "profile.profile_142"),
      value: '<t:' + Math.floor(targetUser.createdTimestamp / 1000) + ':R>',
      inline: true
    }, {
      name: '⭐ Level',
      value: '**Lv.' + lvl + '** — ' + xp + '/' + needed + ' XP\n`' + bar + '`',
      inline: true
    }, {
      name: '💰 Xu',
      value: '🪙 **' + balance.toLocaleString() + '** xu\n🏦 **' + bank.toLocaleString() + i18n.get(lang, "profile.profile_143"),
      inline: true
    }, {
      name: i18n.get(lang, "profile.profile_144"),
      value: '**' + warnings + i18n.get(lang, "profile.profile_145"),
      inline: true
    }, {
      name: '🏷️ Roles (' + (member ? member.roles.cache.size - 1 : 0) + ')',
      value: roles,
      inline: false
    }).setFooter({
      text: i18n.get(lang, "profile.profile_146"),
      iconURL: client.user.displayAvatarURL()
    }).setTimestamp();
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};