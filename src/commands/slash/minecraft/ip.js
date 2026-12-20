'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'ip',
  aliases: ['mcip', 'serverip'],
  description: 'ip.ip_1204',
  category: 'Minecraft',
  cooldown: 5,
  rawTriggers: ['!ip'],
  data: new SlashCommandBuilder().setName('ip').setDescription('Hiển thị IP server Minecraft Stela SMP'),
  async execute(interactionOrMessage, args, client) {
    const mainIp = process.env.MC_SERVER_IP || 'stelamc.xyz';
    const altIp = process.env.MC_SERVER_IP_ALT || 'stelasmp.online';
    const port = process.env.MC_SERVER_PORT || '25565';
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    
    const content = `## 🌐 IP Server Tại Celest:\n\`\`\`\n${mainIp}\n\`\`\`\n## 🔌 Ip Phụ: \`${altIp}\`  |  📡 Port: \`${port}\``;

    if (isSlash) {
      await interactionOrMessage.reply({ content });
    } else {
      await interactionOrMessage.reply({ content });
    }
  }
};