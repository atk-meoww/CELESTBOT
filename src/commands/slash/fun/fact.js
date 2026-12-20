const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
module.exports = {
  data: new SlashCommandBuilder().setName('fact').setDescription('Random fact from config/facts.json.'),
  name: 'fact',
  description: 'Random fact from config/facts.json.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const factsPath = path.join(__dirname, '../../../../config/facts.json');
      let facts = [];
      if (fs.existsSync(factsPath)) {
        facts = JSON.parse(fs.readFileSync(factsPath, 'utf8'));
      }
      if (!facts || facts.length === 0) {
        facts = [i18n.get(lang, "fact.fact_1097")];
      }
      const fact = facts[Math.floor(Math.random() * facts.length)];
      const embed = new EmbedBuilder().setColor('Random').setTitle(i18n.get(lang, "fact.fact_1098")).setDescription(fact).setFooter({
        text: i18n.get(lang, "fact.fact_1099")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "fact.fact_1100");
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