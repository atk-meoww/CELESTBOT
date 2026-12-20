'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  evaluate
} = require('mathjs');
module.exports = {
  name: 'calculator',
  aliases: ['calc', 'math'],
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('calculator').setDescription('Tính toán biểu thức toán học').addStringOption(option => option.setName('expression').setDescription('Biểu thức cần tính (vd: 2+2)').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const expression = isSlash ? interaction.options.getString('expression') : args.join(' ');
    if (!expression) {
      return isSlash ? interaction.reply(i18n.get(lang, "calculator.calculator_573")) : interaction.reply(i18n.get(lang, "calculator.calculator_574"));
    }
    try {
      const result = evaluate(expression);
      const embed = new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "calculator.calculator_575")).addFields({
        name: i18n.get(lang, "calculator.calculator_576"),
        value: `\`\`\`\n${expression}\n\`\`\``
      }, {
        name: i18n.get(lang, "calculator.calculator_577"),
        value: `\`\`\`\n${result}\n\`\`\``
      }).setFooter({
        text: i18n.get(lang, "calculator.calculator_578")
      });
      return isSlash ? interaction.reply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setTitle(i18n.get(lang, "calculator.calculator_579")).setDescription(i18n.get(lang, "calculator.calculator_580"));
      return isSlash ? interaction.reply({
        embeds: [errEmbed]
      }) : interaction.reply({
        embeds: [errEmbed]
      });
    }
  }
};