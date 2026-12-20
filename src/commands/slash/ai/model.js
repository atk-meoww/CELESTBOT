'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'model',
  description: 'model.model_471',
  category: 'AI',
  data: new SlashCommandBuilder().setName('model').setDescription('Chọn AI model cho toàn hệ thống').addStringOption(opt => opt.setName('name').setDescription('Tên model (vd: gemini-1.5-pro, gemini-1.5-flash)').setRequired(true).addChoices({
    name: 'Gemini 1.5 Flash (Nhanh)',
    value: 'gemini-1.5-flash'
  }, {
    name: 'model.model_474',
    value: 'gemini-1.5-pro'
  })),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let modelName = '';
    if (isSlash) {
      modelName = interaction.options.getString('name');
    } else {
      const args = Array.from(arguments)[1];
      modelName = args[0];
      if (!modelName) return interaction.reply(i18n.get(lang, "model.model_475"));
    }
    global.AI_MODEL_PREFERENCE = modelName;
    const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "model.model_476")).setDescription(i18n.get(lang, "model.model_477", {
      param0: modelName
    })).setFooter({
      text: i18n.get(lang, "model.model_478")
    });
    if (isSlash) await interaction.reply({
      embeds: [embed]
    });else await interaction.reply({
      embeds: [embed]
    });
  }
};