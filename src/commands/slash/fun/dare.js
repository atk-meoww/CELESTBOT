const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('dare').setDescription('Random dare challenge (Vietnamese).'),
  name: 'dare',
  description: 'Random dare challenge (Vietnamese).',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const challenges = [i18n.get(lang, "dare.dare_1083"), i18n.get(lang, "dare.dare_1084"), i18n.get(lang, "dare.dare_1085"), i18n.get(lang, "dare.dare_1086"), i18n.get(lang, "dare.dare_1087"), i18n.get(lang, "dare.dare_1088"), i18n.get(lang, "dare.dare_1089"), i18n.get(lang, "dare.dare_1090"), i18n.get(lang, "dare.dare_1091"), i18n.get(lang, "dare.dare_1092")];
      const dare = challenges[Math.floor(Math.random() * challenges.length)];
      const embed = new EmbedBuilder().setColor('Red').setTitle(i18n.get(lang, "dare.dare_1093")).setDescription(i18n.get(lang, "dare.dare_1094", {
        param0: dare
      })).setFooter({
        text: i18n.get(lang, "dare.dare_1095")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "dare.dare_1096");
      if (isSlash) {
        if (interaction.deferred || interaction.replied) await interaction.editReply({
          content: reply,
          flags: 64
        }).catch(() => {});else await interaction.reply({
          content: reply,
          flags: 64
        }).catch(() => {});
      } else {
        await interaction.reply(reply).catch(() => {});
      }
    }
  }
};