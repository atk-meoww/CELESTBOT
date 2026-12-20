const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('truth').setDescription('Random truth question (Vietnamese).'),
  name: 'truth',
  description: 'Random truth question (Vietnamese).',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const questions = [i18n.get(lang, "truth.truth_1161"), i18n.get(lang, "truth.truth_1162"), i18n.get(lang, "truth.truth_1163"), i18n.get(lang, "truth.truth_1164"), i18n.get(lang, "truth.truth_1165"), i18n.get(lang, "truth.truth_1166"), i18n.get(lang, "truth.truth_1167"), i18n.get(lang, "truth.truth_1168"), i18n.get(lang, "truth.truth_1169"), i18n.get(lang, "truth.truth_1170")];
      const question = questions[Math.floor(Math.random() * questions.length)];
      const embed = new EmbedBuilder().setColor('Blue').setTitle(i18n.get(lang, "truth.truth_1171")).setDescription(i18n.get(lang, "truth.truth_1172", {
        param0: question
      })).setFooter({
        text: i18n.get(lang, "truth.truth_1173")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "truth.truth_1174");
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