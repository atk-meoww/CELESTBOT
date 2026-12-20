const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('rps').setDescription('Rock paper scissors with the bot.').addStringOption(option => option.setName('choice').setDescription('Chọn búa, bao, hoặc kéo').setRequired(true).addChoices({
    name: 'rps.rps_1128',
    value: 'rock'
  }, {
    name: 'Bao',
    value: 'paper'
  }, {
    name: 'rps.rps_1129',
    value: 'scissors'
  })),
  name: 'rps',
  description: 'Rock paper scissors with the bot.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      let userChoice;
      if (isSlash) {
        userChoice = interaction.options.getString('choice');
      } else {
        const c = args[0]?.toLowerCase();
        if ([i18n.get(lang, "rps.rps_1130"), 'rock', 'bua'].includes(c)) userChoice = 'rock';else if (['bao', 'paper'].includes(c)) userChoice = 'paper';else if ([i18n.get(lang, "rps.rps_1131"), 'keo', 'scissors'].includes(c)) userChoice = 'scissors';
      }
      if (!userChoice) {
        const reply = i18n.get(lang, "rps.rps_1132");
        return isSlash ? await interaction.reply({
          content: reply,
          flags: 64
        }) : await interaction.reply(reply);
      }
      const choices = ['rock', 'paper', 'scissors'];
      const botChoice = choices[Math.floor(Math.random() * choices.length)];
      const emojiMap = {
        rock: '🪨',
        paper: '📄',
        scissors: '✂️'
      };
      const nameMap = {
        rock: i18n.get(lang, "rps.rps_1133"),
        paper: 'Bao',
        scissors: i18n.get(lang, "rps.rps_1134")
      };
      let result;
      if (userChoice === botChoice) result = i18n.get(lang, "rps.rps_1135");else if (userChoice === 'rock' && botChoice === 'scissors' || userChoice === 'paper' && botChoice === 'rock' || userChoice === 'scissors' && botChoice === 'paper') result = i18n.get(lang, "rps.rps_1136");else result = i18n.get(lang, "rps.rps_1137");
      const embed = new EmbedBuilder().setColor(result.includes(i18n.get(lang, "rps.rps_1138")) ? 'Green' : result.includes('thua') ? 'Red' : 'Yellow').setTitle(i18n.get(lang, "rps.rps_1139")).addFields({
        name: i18n.get(lang, "rps.rps_1140"),
        value: `${emojiMap[userChoice]} ${nameMap[userChoice]}`,
        inline: true
      }, {
        name: i18n.get(lang, "rps.rps_1141"),
        value: `${emojiMap[botChoice]} ${nameMap[botChoice]}`,
        inline: true
      }, {
        name: i18n.get(lang, "rps.rps_1142"),
        value: result
      }).setFooter({
        text: i18n.get(lang, "rps.rps_1143")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "rps.rps_1144");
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