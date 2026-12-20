'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'sodu',
  description: 'sodu.sodu_1899',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('sodu').setDescription('Xem số dư point/coin của bạn'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const user = interaction.user;
    const [data] = await Economy.findOrCreate({
      where: {
        userId: user.id,
        guildId: interaction.guildId || 'global'
      },
      defaults: {
        balance: 0,
        bank: 0
      }
    });
    const embed = new EmbedBuilder().setColor(0x00FFCC).setTitle(i18n.get(lang, "sodu.sodu_1901")).setDescription(i18n.get(lang, "sodu.sodu_1902", {
      param0: user.id,
      param1: (data.balance || 0).toLocaleString()
    })).setFooter({
      text: i18n.get(lang, "sodu.sodu_1903")
    }).setTimestamp();
    await interaction.reply({
      embeds: [embed],
      flags: 64
    });
  }
};