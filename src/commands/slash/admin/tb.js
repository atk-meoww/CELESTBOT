'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'tb',
  aliases: ['thongbao', 'announce'],
  description: 'tb.tb_395',
  category: 'Admin',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('tb').setDescription('Gửi thông báo toàn server').addStringOption(o => o.setName('noidung').setDescription('Nội dung thông báo').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "tb.tb_398")).setFooter({
          text: i18n.get(lang, "tb.tb_399")
        })],
        flags: 64
      });
    }
    const content = isSlash ? interactionOrMessage.options.getString('noidung') : args.join(' ');
    if (!content) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "tb.tb_400")).setFooter({
        text: i18n.get(lang, "tb.tb_401")
      })]
    });
    const ANNOUNCE_CHANNEL_ID = process.env.ANNOUNCE_CHANNEL_ID;
    const MEMBER_ROLE_ID = process.env.MEMBER_ROLE_ID;
    const announceChannel = interactionOrMessage.guild.channels.cache.get(ANNOUNCE_CHANNEL_ID);
    if (!announceChannel) return interactionOrMessage.reply({
      content: i18n.get(lang, "tb.tb_402"),
      flags: 64
    });
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "tb.tb_403")).setDescription(content).setFooter({
      text: actor.tag,
      iconURL: actor.displayAvatarURL()
    }).setTimestamp();
    await announceChannel.send({
      content: MEMBER_ROLE_ID ? `<@&${MEMBER_ROLE_ID}>` : '',
      embeds: [embed]
    });
    if (!isSlash && interactionOrMessage.deletable) {
      await interactionOrMessage.delete().catch(() => {});
    }
    const confirmMsg = await interactionOrMessage.channel.send({
      embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "tb.tb_404", {
        param0: ANNOUNCE_CHANNEL_ID
      })).setFooter({
        text: i18n.get(lang, "tb.tb_405")
      })]
    });
    if (!isSlash) setTimeout(() => confirmMsg.delete().catch(() => {}), 5000);else interactionOrMessage.reply({
      content: i18n.get(lang, "tb.tb_406", {
        param0: ANNOUNCE_CHANNEL_ID
      }),
      flags: 64
    });
  }
};