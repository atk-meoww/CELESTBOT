'use strict';
const { EmbedBuilder } = require('discord.js');
const rules = require('../../../../config/rules.json');

module.exports = {
  name: 'rules',
  description: 'Hiển thị luật của máy chủ.',
  aliases: ['noiquy', 'rule'],
  category: 'Community',
  async run(client, message, args) {
    const data = rules.server_rules;
    const embed = new EmbedBuilder()
      .setTitle(data.title)
      .setColor('#7B2FBE')
      .setDescription(`*${data.notice}*`)
      .setFooter({ text: data.footer })
      .setTimestamp();

    data.categories.forEach(cat => {
      let desc = cat.description ? `${cat.description}\n` : '';
      cat.rules.forEach(r => {
        desc += `• **${r.violation}**: ${r.punishment}\n`;
      });
      embed.addFields({ name: cat.title, value: desc.substring(0, 1024), inline: false });
    });
    await message.reply({ embeds: [embed] });
  }
};
