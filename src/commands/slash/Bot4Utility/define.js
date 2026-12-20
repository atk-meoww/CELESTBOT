'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const fetch = require('node-fetch');
module.exports = {
  name: 'define',
  aliases: ['dict', 'tu-dien'],
  category: 'Bot4Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('define').setDescription('Tra từ điển tiếng Anh (Free Dictionary API)').addStringOption(option => option.setName('word').setDescription('Từ tiếng Anh cần tra').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const word = isSlash ? interaction.options.getString('word') : args[0];
    if (!word) {
      return isSlash ? interaction.reply({
        content: i18n.get(lang, "define.define_583"),
        flags: 64
      }) : interaction.reply(i18n.get(lang, "define.define_584"));
    }
    if (isSlash) await interaction.deferReply();
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (!res.ok) {
        const errMsg = i18n.get(lang, "define.define_585", {
          param0: word
        });
        return isSlash ? interaction.editReply(errMsg) : interaction.reply(errMsg);
      }
      const data = await res.json();
      const entry = data[0];
      const meaning = entry.meanings[0];
      const definition = meaning.definitions[0];
      const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "define.define_586", {
        param0: entry.word
      })).setDescription(entry.phonetic ? i18n.get(lang, "define.define_587", {
        param0: entry.phonetic
      }) : null).addFields({
        name: i18n.get(lang, "define.define_588"),
        value: meaning.partOfSpeech || i18n.get(lang, "define.define_589"),
        inline: true
      }, {
        name: i18n.get(lang, "define.define_590"),
        value: definition.definition || i18n.get(lang, "define.define_591"),
        inline: false
      });
      if (definition.example) {
        embed.addFields({
          name: i18n.get(lang, "define.define_592"),
          value: `*${definition.example}*`,
          inline: false
        });
      }
      embed.setFooter({
        text: i18n.get(lang, "define.define_593")
      });
      return isSlash ? interaction.editReply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error('[Define] Error:', err);
      const errMsg = i18n.get(lang, "define.define_594");
      return isSlash ? interaction.editReply(errMsg) : interaction.reply(errMsg);
    }
  }
};