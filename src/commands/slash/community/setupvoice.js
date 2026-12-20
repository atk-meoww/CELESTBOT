'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
const GuildConfig = require('../../../models/GuildConfig');
module.exports = {
  name: 'setupvoice',
  aliases: ['setupvoice', 'voice', 'voicecreate'],
  description: 'setupvoice.setupvoice_797',
  category: 'Community',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('setupvoice').setDescription('Thiết lập hệ thống tạo phòng Voice tự động (Join to Create) (Admin only)'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    if (!isAdmin(interactionOrMessage)) {
      const errEmbed = new EmbedBuilder().setColor(0xFF0000).setDescription(i18n.get(lang, "setupvoice.setupvoice_799")).setFooter({
        text: i18n.get(lang, "setupvoice.setupvoice_800")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    if (isSlash) await interactionOrMessage.deferReply();
    try {
      const category = await guild.channels.create({
        name: '🔊 VOICE ROOMS',
        type: ChannelType.GuildCategory
      });
      const joinChannel = await guild.channels.create({
        name: i18n.get(lang, "setupvoice.setupvoice_801"),
        type: ChannelType.GuildVoice,
        parent: category.id,
        permissionOverwrites: [{
          id: guild.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect],
          deny: [PermissionFlagsBits.Speak]
        }]
      });
      const [gc] = await GuildConfig.findOrCreate({
        where: {
          guildId: guild.id
        }
      });
      gc.tempVoiceCategory = category.id;
      gc.tempVoiceJoinChannel = joinChannel.id;
      gc.tempVoiceChannels = [];
      await gc.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "setupvoice.setupvoice_802")).setDescription(i18n.get(lang, "setupvoice.setupvoice_803", {
        param0: category.name,
        param1: joinChannel.name
      })).setFooter({
        text: i18n.get(lang, "setupvoice.setupvoice_804"),
        iconURL: author.displayAvatarURL()
      });
      return isSlash ? interactionOrMessage.editReply({
        embeds: [embed]
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const errEmbed = new EmbedBuilder().setColor(0xFF0000).setDescription(i18n.get(lang, "setupvoice.setupvoice_805"));
      return isSlash ? interactionOrMessage.editReply({
        embeds: [errEmbed]
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
  }
};