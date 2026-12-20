'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Suggestion = require('../../../models/Suggestion');
const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
module.exports = {
  name: 'suggest',
  aliases: ['denghi', 'dexuat'],
  description: 'suggest.suggest_202',
  category: 'Utility',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('suggest').setDescription('Gửi đề xuất cho server').addStringOption(o => o.setName('noidung').setDescription('Nội dung đề xuất').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guild.id;
    const content = isSlash ? interactionOrMessage.options.getString('noidung') : args.join(' ');
    if (!content) return interactionOrMessage.reply(i18n.get(lang, "suggest.suggest_205"));
    const GuildConfig = require('../../../models/GuildConfig');
    const gc = await GuildConfig.findOne({
      where: {
        guildId
      }
    });
    const suggestionChId = gc?.suggestionChannel || process.env.SUGGESTION_CHANNEL_ID;
    const ch = suggestionChId ? interactionOrMessage.guild.channels.cache.get(suggestionChId) : null;
    const doc = await Suggestion.create({
      guildId,
      userId: user.id,
      content,
      status: 'PENDING'
    });
    const approveBtn = new ButtonBuilder().setCustomId(`suggest_approve_${doc.id}`).setLabel(i18n.get(lang, "suggest.suggest_206")).setStyle(ButtonStyle.Success);
    const rejectBtn = new ButtonBuilder().setCustomId(`suggest_reject_${doc.id}`).setLabel(i18n.get(lang, "suggest.suggest_207")).setStyle(ButtonStyle.Danger);
    const row = new ActionRowBuilder().addComponents(approveBtn, rejectBtn);
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "suggest.suggest_208")).setDescription(content).addFields({
      name: i18n.get(lang, "suggest.suggest_209"),
      value: `${user.tag} (${user.id})`,
      inline: true
    }, {
      name: '🔢 ID',
      value: `${doc.id}`,
      inline: true
    }, {
      name: i18n.get(lang, "suggest.suggest_210"),
      value: i18n.get(lang, "suggest.suggest_211"),
      inline: true
    }).setThumbnail(user.displayAvatarURL()).setFooter({
      text: i18n.get(lang, "suggest.suggest_212")
    }).setTimestamp();
    let msg;
    if (ch) {
      msg = await ch.send({
        embeds: [embed],
        components: [row]
      });
      await doc.update({
        messageId: String(msg.id),
        channelId: suggestionChId
      });
    }
    const confirm = new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "suggest.suggest_213", {
      param0: ch ? ` (${ch})` : ''
    })).setFooter({
      text: i18n.get(lang, "suggest.suggest_214")
    });
    isSlash ? await interactionOrMessage.reply({
      embeds: [confirm],
      flags: 64
    }) : await interactionOrMessage.reply({
      embeds: [confirm]
    });
  }
};