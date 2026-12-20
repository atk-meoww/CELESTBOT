const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType
} = require('discord.js');
const fs = require('fs');
const path = require('path');
module.exports = {
  data: new SlashCommandBuilder().setName('trivia').setDescription('Random trivia with A/B/C/D buttons.'),
  name: 'trivia',
  description: 'Random trivia with A/B/C/D buttons.',
  category: 'Fun',
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    try {
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const author = isSlash ? interaction.user : interaction.author;
      const triviaPath = path.join(__dirname, '../../../../config/trivia.json');
      let trivias = [];
      if (fs.existsSync(triviaPath)) {
        trivias = JSON.parse(fs.readFileSync(triviaPath, 'utf8'));
      }
      if (!trivias || trivias.length === 0) {
        const reply = i18n.get(lang, "trivia.trivia_1155");
        return isSlash ? await interaction.reply({
          content: reply,
          flags: 64
        }) : await interaction.reply(reply);
      }
      const trivia = trivias[Math.floor(Math.random() * trivias.length)];
      const labels = ['A', 'B', 'C', 'D'];
      let optionsText = '';
      const row = new ActionRowBuilder();
      for (let i = 0; i < trivia.options.length; i++) {
        optionsText += `**${labels[i]}**. ${trivia.options[i]}\n`;
        row.addComponents(new ButtonBuilder().setCustomId(`trivia_${i}`).setLabel(labels[i]).setStyle(ButtonStyle.Primary));
      }
      const embed = new EmbedBuilder().setColor('Purple').setTitle('📚 Trivia').setDescription(i18n.get(lang, "trivia.trivia_1156", {
        param0: trivia.question,
        param1: optionsText
      })).setFooter({
        text: i18n.get(lang, "trivia.trivia_1157")
      });
      const replyMsg = await interaction.reply({
        embeds: [embed],
        components: [row],
        fetchReply: true
      });
      try {
        const filter = i => i.user.id === author.id && i.customId.startsWith('trivia_');
        const channel = interaction.channel;
        const msgForCollector = isSlash ? await interaction.fetchReply() : replyMsg;
        const collector = msgForCollector.createMessageComponentCollector({
          filter,
          componentType: ComponentType.Button,
          time: 15000,
          max: 1
        });
        collector.on('collect', async i => {
          const selectedIndex = parseInt(i.customId.split('_')[1]);
          const isCorrect = selectedIndex === trivia.answer;
          const components = row.components;
          components.forEach((btn, idx) => {
            btn.setDisabled(true);
            if (idx === trivia.answer) {
              btn.setStyle(ButtonStyle.Success);
            } else if (idx === selectedIndex && !isCorrect) {
              btn.setStyle(ButtonStyle.Danger);
            } else {
              btn.setStyle(ButtonStyle.Secondary);
            }
          });
          const resultEmbed = EmbedBuilder.from(embed).setDescription(i18n.get(lang, "trivia.trivia_1158", {
            param0: trivia.question,
            param1: optionsText,
            param2: isCorrect ? '✅ **Chính xác!**' : `❌ **Sai rồi!** Đáp án đúng là **${labels[trivia.answer]}**.`
          }));
          await i.update({
            embeds: [resultEmbed],
            components: [row]
          });
        });
        collector.on('end', async collected => {
          if (collected.size === 0) {
            const components = row.components;
            components.forEach((btn, idx) => {
              btn.setDisabled(true);
              if (idx === trivia.answer) btn.setStyle(ButtonStyle.Success);else btn.setStyle(ButtonStyle.Secondary);
            });
            const timeOutEmbed = EmbedBuilder.from(embed).setDescription(i18n.get(lang, "trivia.trivia_1159", {
              param0: trivia.question,
              param1: optionsText,
              param2: labels[trivia.answer]
            }));
            await msgForCollector.edit({
              embeds: [timeOutEmbed],
              components: [row]
            }).catch(() => {});
          }
        });
      } catch (err) {
        console.error(err);
      }
    } catch (error) {
      console.error(error);
      const isSlash = interaction.isChatInputCommand ? interaction.isChatInputCommand() : false;
      const reply = i18n.get(lang, "trivia.trivia_1160");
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