'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  getMcTier
} = require('../../../utils/mcTierScraper');
module.exports = {
  name: 'tier',
  aliases: ['checktier', 'pvptier', 'rank-pvp'],
  description: 'tier.tier_1256',
  category: 'Minecraft',
  cooldown: 15,
  data: new SlashCommandBuilder().setName('tier').setDescription('Tra cứu tier PvP của IGN').addStringOption(o => o.setName('ign').setDescription('In-game name cần tra cứu').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const ign = isSlash ? interactionOrMessage.options.getString('ign') : args[0];
    if (!ign) return interactionOrMessage.reply(i18n.get(lang, "tier.tier_1259"));
    const loadingEmbed = new EmbedBuilder().setColor('#7B2FBE').setDescription(i18n.get(lang, "tier.tier_1260", {
      param0: ign
    })).setFooter({
      text: i18n.get(lang, "tier.tier_1261")
    });
    let msg;
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [loadingEmbed]
      });
    } else {
      msg = await interactionOrMessage.reply({
        embeds: [loadingEmbed]
      });
    }
    const result = await getMcTier(ign);
    const embed = result ? new EmbedBuilder().setColor('#00D26A').setTitle(`⚔️ PvP Tier — ${ign}`).addFields({
      name: i18n.get(lang, "tier.tier_1262"),
      value: result.tier || i18n.get(lang, "tier.tier_1263"),
      inline: false
    }, {
      name: i18n.get(lang, "tier.tier_1264"),
      value: result.source,
      inline: true
    }).setFooter({
      text: i18n.get(lang, "tier.tier_1265")
    }).setTimestamp() : new EmbedBuilder().setColor('#FF4757').setTitle(i18n.get(lang, "tier.tier_1266", {
      param0: ign
    })).setDescription(i18n.get(lang, "tier.tier_1267")).setFooter({
      text: i18n.get(lang, "tier.tier_1268")
    }).setTimestamp();
    if (isSlash) await interactionOrMessage.editReply({
      embeds: [embed]
    });else await msg.edit({
      embeds: [embed]
    });
  }
};