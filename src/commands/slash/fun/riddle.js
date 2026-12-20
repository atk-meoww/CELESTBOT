const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
module.exports = {
  data: new SlashCommandBuilder().setName('riddle').setDescription('Random riddle, wait 60s for answer.'),
  name: 'riddle',
  description: 'Random riddle, wait 60s for answer.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const channel = interaction.channel;
      const riddlesPath = path.join(__dirname, '../../../../config/riddles.json');
      let riddles = [];
      if (fs.existsSync(riddlesPath)) {
        riddles = JSON.parse(fs.readFileSync(riddlesPath, 'utf8'));
      }
      if (!riddles || riddles.length === 0) {
        riddles = [{
          question: i18n.get(lang, "riddle.riddle_1118"),
          answer: i18n.get(lang, "riddle.riddle_1119")
        }];
      }
      const riddle = riddles[Math.floor(Math.random() * riddles.length)];
      const embed = new EmbedBuilder().setColor('Orange').setTitle(i18n.get(lang, "riddle.riddle_1120")).setDescription(i18n.get(lang, "riddle.riddle_1121", {
        param0: riddle.question
      })).setFooter({
        text: i18n.get(lang, "riddle.riddle_1122")
      });
      const replyMsg = await interaction.reply({
        embeds: [embed],
        fetchReply: true
      });
      const filter = m => m.author.id === author.id;
      const collector = channel.createMessageCollector({
        filter,
        time: 60000,
        max: 1
      });
      collector.on('collect', m => {
        if (m.content.toLowerCase().includes(riddle.answer.toLowerCase())) {
          m.reply(i18n.get(lang, "riddle.riddle_1123", {
            param0: riddle.answer
          }));
        } else {
          m.reply(i18n.get(lang, "riddle.riddle_1124", {
            param0: riddle.answer
          }));
        }
      });
      collector.on('end', collected => {
        if (collected.size === 0) {
          channel.send(i18n.get(lang, "riddle.riddle_1125", {
            param0: riddle.answer
          }));
        }
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "riddle.riddle_1126");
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