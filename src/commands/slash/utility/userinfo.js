'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'userinfo',
  aliases: ['ui', 'whois'],
  description: 'userinfo.userinfo_215',
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('userinfo').setDescription('Thông tin về một thành viên').addUserOption(o => o.setName('user').setDescription('User cần xem (mặc định: bạn)')).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    let member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    if (isSlash && interactionOrMessage.options.getMember('user')) member = interactionOrMessage.options.getMember('user');else if (!isSlash && args[0]) {
      const {
        getMember
      } = require('../../../handlers/utils');
      const m = await getMember(interactionOrMessage.guild, args[0]);
      if (m) member = m;
    }
    const user = member.user;
    const roles = member.roles.cache.filter(r => r.id !== interactionOrMessage.guild.id).sort((a, b) => b.position - a.position);
    const roleList = roles.size ? roles.map(r => r.toString()).slice(0, 10).join(', ') : i18n.get(lang, "userinfo.userinfo_218");
    const flags = user.flags?.toArray() || [];
    const embed = new EmbedBuilder().setColor(member.displayHexColor || '#7B2FBE').setTitle(`👤 ${user.tag}`).setThumbnail(user.displayAvatarURL({
      dynamic: true,
      size: 256
    })).addFields({
      name: '🪪 ID',
      value: user.id,
      inline: true
    }, {
      name: '🤖 Bot',
      value: user.bot ? i18n.get(lang, "userinfo.userinfo_219") : i18n.get(lang, "userinfo.userinfo_220"),
      inline: true
    }, {
      name: i18n.get(lang, "userinfo.userinfo_221"),
      value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`,
      inline: true
    }, {
      name: i18n.get(lang, "userinfo.userinfo_222"),
      value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:R>` : 'N/A',
      inline: true
    }, {
      name: '✨ Boost',
      value: member.premiumSince ? `<t:${Math.floor(member.premiumSince.getTime() / 1000)}:R>` : i18n.get(lang, "userinfo.userinfo_223"),
      inline: true
    }, {
      name: '🎭 Nickname',
      value: member.nickname || i18n.get(lang, "userinfo.userinfo_224"),
      inline: true
    }, {
      name: `🎭 Roles (${roles.size})`,
      value: roleList.slice(0, 1024),
      inline: false
    }).setFooter({
      text: i18n.get(lang, "userinfo.userinfo_225")
    }).setTimestamp();
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};