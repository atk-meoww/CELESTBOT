'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const Suggestion = require('../../../models/Suggestion');
const GuildConfig = require('../../../models/GuildConfig');
module.exports = {
  name: 'dexuat',
  category: 'Community',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('dexuat').setDescription('Gửi đề xuất mới cho Server').addStringOption(option => option.setName('content').setDescription('Nội dung đề xuất của bạn').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    
    if (isSlash) {
      await interactionOrMessage.deferReply({ flags: 64 });
    }
    
    const content = isSlash ? interactionOrMessage.options.getString('content') : args.join(' ');
    if (!content) return interactionOrMessage.reply(i18n.get(lang, "suggest.suggest_205"));
    
    const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    try {
      let suggestChannel = interactionOrMessage.channel;
      const gc = await GuildConfig.findOne({
        where: {
          guildId: guild.id
        }
      });
      if (gc && gc.suggestionChannel) {
        const ch = guild.channels.cache.get(gc.suggestionChannel);
        if (ch) suggestChannel = ch;
      }
      const suggestion = await Suggestion.create({
        guildId: guild.id,
        userId: user.id,
        content: content,
        status: 'PENDING'
      });
      const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "dexuat.dexuat_759")).setDescription(content).addFields({
        name: i18n.get(lang, "dexuat.dexuat_760"),
        value: `${user.username} (${user.id})`,
        inline: true
      }, {
        name: '🔢 ID',
        value: suggestion.id.toString(),
        inline: true
      }, {
        name: i18n.get(lang, "dexuat.dexuat_761"),
        value: i18n.get(lang, "dexuat.dexuat_762"),
        inline: true
      }).setThumbnail(user.displayAvatarURL({
        extension: 'png',
        size: 256
      })).setFooter({
        text: i18n.get(lang, "dexuat.dexuat_763")
      }).setTimestamp();
      const approveBtn = new ButtonBuilder().setCustomId(`suggest_approve_${suggestion.id}`).setLabel(i18n.get(lang, "dexuat.dexuat_764")).setStyle(ButtonStyle.Success).setEmoji('✅');
      const rejectBtn = new ButtonBuilder().setCustomId(`suggest_reject_${suggestion.id}`).setLabel(i18n.get(lang, "dexuat.dexuat_765")).setStyle(ButtonStyle.Danger).setEmoji('❌');
      const row = new ActionRowBuilder().addComponents(approveBtn, rejectBtn);
      const suggestMsg = await suggestChannel.send({
        embeds: [embed],
        components: [row]
      });
      suggestion.messageId = suggestMsg.id;
      suggestion.channelId = suggestMsg.channel.id;
      await suggestion.save();
      if (isSlash) {
        await interactionOrMessage.editReply(i18n.get(lang, "dexuat.dexuat_766"));
      } else {
        await interactionOrMessage.reply(i18n.get(lang, "dexuat.dexuat_766"));
      }
    } catch (err) {
      console.error(i18n.get(lang, "dexuat.dexuat_767"), err);
      if (isSlash) {
        await interactionOrMessage.editReply(i18n.get(lang, "dexuat.dexuat_768"));
      } else {
        await interactionOrMessage.reply(i18n.get(lang, "dexuat.dexuat_768"));
      }
    }
  }
};