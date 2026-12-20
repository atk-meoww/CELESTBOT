'use strict';
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { isAdmin } = require('../../../handlers/utils');

module.exports = {
  name: 'ss',
  description: 'Hiển thị danh sách tool SS',
  category: 'Utility',
  async execute(message) {
    const ssToolsPath = path.join(__dirname, '../../../../config/ssTools.json');
    let tools = [];
    try {
      const data = fs.readFileSync(ssToolsPath, 'utf8');
      tools = JSON.parse(data).tools;
    } catch (err) {
      console.error(err);
      return message.reply('❌ Không thể đọc file ssTools.json!');
    }

    let toolsList = tools.map(t => `**${t.name}**\n[Download](${t.download})`).join('\n\n');

    const embed = new EmbedBuilder()
      .setColor('#9b59b6')
      .setTitle('🛠️ Danh Sách Tools SS')
      .setDescription(toolsList)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  }
};
