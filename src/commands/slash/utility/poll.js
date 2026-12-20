'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
module.exports = {
  name: 'poll',
  data: new SlashCommandBuilder().setName('poll').setDescription('Tạo một cuộc bình chọn').addStringOption(option => option.setName('question').setDescription('Câu hỏi bình chọn').setRequired(true)).addStringOption(option => option.setName('options').setDescription('Các lựa chọn ngăn cách bằng dấu phẩy (VD: Option 1, Option 2)').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const question = interaction.options.getString('question');
    const optionsStr = interaction.options.getString('options');
    const options = optionsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
    if (options.length === 0) {
      return interaction.reply({
        content: i18n.get(lang, "poll.poll_133"),
        flags: 64
      });
    }
    if (options.length > 10) {
      return interaction.reply({
        content: i18n.get(lang, "poll.poll_134"),
        flags: 64
      });
    }
    let description = '';
    for (let i = 0; i < options.length; i++) {
      description += `${numberEmojis[i]} ${options[i]}\n`;
    }
    const embed = new EmbedBuilder().setColor('#3498db').setTitle('📊 ' + question).setDescription(description).setFooter({
      text: i18n.get(lang, "poll.poll_135", {
        param0: interaction.user.tag
      })
    }).setTimestamp();
    const pollMessage = await interaction.reply({
      embeds: [embed],
      fetchReply: true
    });
    for (let i = 0; i < options.length; i++) {
      await pollMessage.react(numberEmojis[i]);
    }
  }
};