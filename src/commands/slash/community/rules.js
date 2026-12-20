'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const rules = require('../../../../config/rules.json');
module.exports = {
  name: 'rules',
  description: 'rules.rules_795',
  category: 'Community',
  data: new SlashCommandBuilder().setName('rules').setDescription('Hiển thị nội quy (STELA RULES)'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const data = rules.server_rules;
    const embed = new EmbedBuilder().setTitle(data.title).setColor('#7B2FBE').setDescription(`*${data.notice}*`).setFooter({
      text: data.footer
    }).setTimestamp();
    data.categories.forEach(cat => {
      let desc = cat.description ? `${cat.description}\n` : '';
      cat.rules.forEach(r => {
        desc += `• **${r.violation}**: ${r.punishment}\n`;
      });
      embed.addFields({
        name: cat.title,
        value: desc.substring(0, 1024),
        inline: false
      });
    });
    await interaction.reply({
      embeds: [embed]
    });
  }
};