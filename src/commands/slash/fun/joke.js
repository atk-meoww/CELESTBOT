const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
module.exports = {
  data: new SlashCommandBuilder().setName('joke').setDescription('Random joke from config/jokes.json.'),
  name: 'joke',
  description: 'Random joke from config/jokes.json.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const jokesPath = path.join(__dirname, '../../../../config/jokes.json');
      let jokes = [];
      if (fs.existsSync(jokesPath)) {
        jokes = JSON.parse(fs.readFileSync(jokesPath, 'utf8'));
      }
      if (!jokes || jokes.length === 0) {
        jokes = [i18n.get(lang, "joke.joke_1101")];
      }
      const joke = jokes[Math.floor(Math.random() * jokes.length)];
      const embed = new EmbedBuilder().setColor('Random').setTitle(i18n.get(lang, "joke.joke_1102")).setDescription(joke).setFooter({
        text: i18n.get(lang, "joke.joke_1103")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "joke.joke_1104");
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