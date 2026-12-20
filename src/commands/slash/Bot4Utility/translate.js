'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const translate = require('@vitalets/google-translate-api');
module.exports = {
  name: 'translate',
  aliases: ['trans', 'dich'],
  category: 'Bot4Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('translate').setDescription('Dịch văn bản sang ngôn ngữ khác').addStringOption(option => option.setName('lang').setDescription('Mã ngôn ngữ đích (vd: en, vi, ja, ko)').setRequired(true)).addStringOption(option => option.setName('text').setDescription('Nội dung cần dịch').setRequired(true)),
  async execute(interaction, args, client) {
    const sysLang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let lang = '';
    let text = '';
    if (isSlash) {
      lang = interaction.options.getString('lang');
      text = interaction.options.getString('text');
      await interaction.deferReply();
    } else {
      if (args.length < 2) return interaction.reply(i18n.get(sysLang, "translate.translate_645"));
      lang = args[0];
      text = args.slice(1).join(' ');
    }
    try {
      const res = await translate(text, {
        to: lang
      });
      const embed = new EmbedBuilder().setColor('#4285F4').setTitle(i18n.get(sysLang, "translate.translate_646")).addFields({
        name: i18n.get(sysLang, "translate.translate_647"),
        value: `\`\`\`\n${text}\n\`\`\``
      }, {
        name: i18n.get(sysLang, "translate.translate_648", {
          param0: lang
        }),
        value: `\`\`\`\n${res.text}\n\`\`\``
      }).setFooter({
        text: i18n.get(sysLang, "translate.translate_649")
      });
      return isSlash ? interaction.editReply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error('[Translate] Error:', err);
      const errMsg = i18n.get(sysLang, "translate.translate_650");
      return isSlash ? interaction.editReply(errMsg) : interaction.reply(errMsg);
    }
  }
};