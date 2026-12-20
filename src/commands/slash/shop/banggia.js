'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'banggia',
  description: 'banggia.banggia_1826',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('banggia').setDescription('Xem bảng giá rank & key của CelestSMP'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const embed = new EmbedBuilder().setColor(0xFFD700).setTitle(i18n.get(lang, "banggia.banggia_1828")).setDescription(i18n.get(lang, "banggia.banggia_1829")).addFields({
      name: i18n.get(lang, "banggia.banggia_1830"),
      value: ['`STELA` — **50,000 coin**', '`STELA+` — **70,000 coin**', '`STELA++` — **120,000 coin**', '`SUPERSTELA+` — **150,000 coin**', '`SUPERSTELA++` — **200,000 coin**', '`KINGSTELA++` — **250,000 coin**', '`FLY` — **100,000 coin**', '`CUSTOM` — **500,000 coin**'].join('\n'),
      inline: false
    }, {
      name: i18n.get(lang, "banggia.banggia_1831"),
      value: ['`KEY_AMETHYST` — **20,000 coin**', '`KEY_GOLD` — **10,000 coin**', '`KEY_PRIME` — **10,000 coin**', '`KEY_CRIMSON` — **20,000 coin**', '`KEY_VKHT` — **20,000 coin**', '`KIT_CUSTOM` — **300,000 coin**'].join('\n'),
      inline: false
    }).setFooter({
      text: i18n.get(lang, "banggia.banggia_1832")
    }).setTimestamp();
    await interaction.reply({
      embeds: [embed]
    });
  }
};