'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'serverinfo',
  aliases: ['si', 'guildinfo'],
  description: 'serverinfo.serverinfo_185',
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('Thông tin về server hiện tại').setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    if (!guild) return interactionOrMessage.reply({ content: 'Lệnh này chỉ khả dụng trong Server!', ephemeral: true });
    
    try {
      await guild.fetch();
    } catch (e) {}
    const textCh = guild.channels.cache.filter(c => c.type === 0).size;
    const voiceCh = guild.channels.cache.filter(c => c.type === 2).size;
    const catCh = guild.channels.cache.filter(c => c.type === 4).size;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, 'serverinfo.title', {
      name: guild.name
    })).setThumbnail(guild.iconURL({
      dynamic: true,
      size: 256
    })).addFields({
      name: i18n.get(lang, 'serverinfo.id'),
      value: guild.id,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.owner'),
      value: `<@${guild.ownerId}>`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.createdAt'),
      value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.members'),
      value: i18n.get(lang, 'serverinfo.membersValue', {
        memberCount: guild.memberCount,
        bots
      }),
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.textChannels'),
      value: `${textCh}`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.voiceChannels'),
      value: `${voiceCh}`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.categories'),
      value: `${catCh}`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.roles'),
      value: `${guild.roles.cache.size}`,
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.boostLevel'),
      value: i18n.get(lang, 'serverinfo.boostValue', {
        premiumTier: guild.premiumTier,
        premiumSubscriptionCount: guild.premiumSubscriptionCount
      }),
      inline: true
    }, {
      name: i18n.get(lang, 'serverinfo.verification'),
      value: guild.verificationLevel.toString(),
      inline: true
    }).setImage(guild.bannerURL({
      size: 1024
    }) || null).setFooter({
      text: i18n.get(lang, 'serverinfo.footer')
    }).setTimestamp();
    isSlash ? await interactionOrMessage.reply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};