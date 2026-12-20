const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('choose').setDescription('Pick random from choices separated by `|`.').addStringOption(option => option.setName('choices').setDescription('Các lựa chọn cách nhau bởi `|`').setRequired(true)),
  name: 'choose',
  description: 'Pick random from choices separated by `|`.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      let choicesStr;
      if (isSlash) {
        choicesStr = interaction.options.getString('choices');
      } else {
        choicesStr = args.join(' ');
      }
      if (!choicesStr) {
        const reply = i18n.get(lang, "choose.choose_1077");
        return isSlash ? await interaction.reply({
          content: reply,
          flags: 64
        }) : await interaction.reply(reply);
      }
      const choices = choicesStr.split('|').map(c => c.trim()).filter(c => c.length > 0);
      if (choices.length < 2) {
        const reply = i18n.get(lang, "choose.choose_1078");
        return isSlash ? await interaction.reply({
          content: reply,
          flags: 64
        }) : await interaction.reply(reply);
      }
      const chosen = choices[Math.floor(Math.random() * choices.length)];
      const embed = new EmbedBuilder().setColor('Random').setTitle(i18n.get(lang, "choose.choose_1079")).setDescription(i18n.get(lang, "choose.choose_1080", {
        param0: choices.join('`, `'),
        param1: chosen
      })).setFooter({
        text: i18n.get(lang, "choose.choose_1081")
      });
      await interaction.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "choose.choose_1082");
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