'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
const ServerStats = require('../../../models/ServerStats');
module.exports = {
  name: 'setupstats',
  enabled: true,
  description: 'setupstats.setupstats_339',
  category: 'Admin',
  data: new SlashCommandBuilder().setName('setupstats').setDescription('Tạo hệ thống kênh thống kê server (Server Stats)').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const guild = interactionOrMessage.guild;
    const embed = new EmbedBuilder().setColor('#7B2FBE').setDescription(i18n.get(lang, "setupstats.setupstats_341")).setFooter({
      text: i18n.get(lang, "setupstats.setupstats_342")
    });
    const reply = await (isSlash ? interactionOrMessage.reply({
      embeds: [embed],
      fetchReply: true
    }) : interactionOrMessage.reply({
      embeds: [embed]
    }));
    try {
      const category = await guild.channels.create({
        name: i18n.get(lang, "setupstats.setupstats_343"),
        type: ChannelType.GuildCategory,
        position: 0,
        permissionOverwrites: [{
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        }]
      });
      const memberCount = guild.memberCount;
      const botCount = guild.members.cache.filter(m => m.user.bot).size;
      const boosterCount = guild.premiumSubscriptionCount || 0;
      const channelCount = guild.channels.cache.size;
      const memberCh = await guild.channels.create({
        name: i18n.get(lang, "setupstats.setupstats_344", {
          param0: memberCount
        }),
        type: ChannelType.GuildVoice,
        parent: category.id,
        permissionOverwrites: [{
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        }]
      });
      const botCh = await guild.channels.create({
        name: `🤖 Bot: ${botCount}`,
        type: ChannelType.GuildVoice,
        parent: category.id,
        permissionOverwrites: [{
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        }]
      });
      const boosterCh = await guild.channels.create({
        name: `🚀 Booster: ${boosterCount}`,
        type: ChannelType.GuildVoice,
        parent: category.id,
        permissionOverwrites: [{
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        }]
      });
      const channelCh = await guild.channels.create({
        name: i18n.get(lang, "setupstats.setupstats_345", {
          param0: channelCount
        }),
        type: ChannelType.GuildVoice,
        parent: category.id,
        permissionOverwrites: [{
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        }]
      });
      await ServerStats.upsert({
        guildId: guild.id,
        categoryId: category.id,
        memberChId: memberCh.id,
        botChId: botCh.id,
        boosterChId: boosterCh.id,
        channelChId: channelCh.id
      });
      const successEmbed = new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "setupstats.setupstats_346")).setDescription(i18n.get(lang, "setupstats.setupstats_347")).setFooter({
        text: i18n.get(lang, "setupstats.setupstats_348")
      });
      if (isSlash) await interactionOrMessage.editReply({
        embeds: [successEmbed]
      });else await reply.edit({
        embeds: [successEmbed]
      });
    } catch (err) {
      console.error(err);
      const errorEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "setupstats.setupstats_349", {
        param0: err.message
      })).setFooter({
        text: i18n.get(lang, "setupstats.setupstats_350")
      });
      if (isSlash) await interactionOrMessage.editReply({
        embeds: [errorEmbed]
      });else await reply.edit({
        embeds: [errorEmbed]
      });
    }
  }
};