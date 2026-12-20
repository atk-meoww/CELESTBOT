'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'tiercheck',
  category: 'Minecraft',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('tiercheck').setDescription('Kiểm tra quyền lợi VIP/Donate của server Minecraft').addStringOption(option => option.setName('rank').setDescription('Tên Rank/Tier muốn xem chi tiết (vd: VIP, MVP, MVP+)').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const rankName = interaction.options.getString('rank');
    const tiers = {
      'VIP': {
        price: i18n.get(lang, "tiercheck.tiercheck_1271"),
        perks: ['Prefix [VIP]', '/fly trong Lobby', i18n.get(lang, "tiercheck.tiercheck_1272")]
      },
      'MVP': {
        price: i18n.get(lang, "tiercheck.tiercheck_1273"),
        perks: ['Prefix [MVP]', i18n.get(lang, "tiercheck.tiercheck_1274"), i18n.get(lang, "tiercheck.tiercheck_1275"), i18n.get(lang, "tiercheck.tiercheck_1276")]
      },
      'MVP+': {
        price: i18n.get(lang, "tiercheck.tiercheck_1277"),
        perks: ['Prefix [MVP+]', i18n.get(lang, "tiercheck.tiercheck_1278"), i18n.get(lang, "tiercheck.tiercheck_1279"), i18n.get(lang, "tiercheck.tiercheck_1280")]
      }
    };
    if (rankName && tiers[rankName.toUpperCase()]) {
      const tier = tiers[rankName.toUpperCase()];
      const embed = new EmbedBuilder().setColor('#FFA500').setTitle(i18n.get(lang, "tiercheck.tiercheck_1281", {
        param0: rankName.toUpperCase()
      })).setDescription(i18n.get(lang, "tiercheck.tiercheck_1282", {
        param0: tier.price,
        param1: tier.perks.map(p => `✅ ${p}`).join('\n')
      })).setFooter({
        text: i18n.get(lang, "tiercheck.tiercheck_1283")
      });
      return interaction.reply({
        embeds: [embed]
      });
    }
    const embed = new EmbedBuilder().setColor('#00FF00').setTitle(i18n.get(lang, "tiercheck.tiercheck_1284")).setDescription(i18n.get(lang, "tiercheck.tiercheck_1285")).addFields({
      name: '⭐ VIP',
      value: i18n.get(lang, "tiercheck.tiercheck_1286"),
      inline: true
    }, {
      name: '⭐⭐ MVP',
      value: i18n.get(lang, "tiercheck.tiercheck_1287"),
      inline: true
    }, {
      name: '⭐⭐⭐ MVP+',
      value: i18n.get(lang, "tiercheck.tiercheck_1288"),
      inline: true
    }).setFooter({
      text: i18n.get(lang, "tiercheck.tiercheck_1289")
    });
    await interaction.reply({
      embeds: [embed]
    });
  }
};