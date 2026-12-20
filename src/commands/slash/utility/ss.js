const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const {
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'ss',
  enabled: true,
  description: 'ss.ss_195',
  category: 'Utility',
  aliases: ['download', 'taifile'],
  usage: '!ss',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('ss').setDescription('Danh sách phần mềm SS đã được Staff duyệt').setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const cfg = loadConfig();
    const toolsPath = path.join(__dirname, '../../../../config/ssTools.json');
    let toolsData = {
      tools: []
    };
    try {
      if (fs.existsSync(toolsPath)) {
        toolsData = JSON.parse(fs.readFileSync(toolsPath, 'utf8'));
      }
    } catch (err) {
      console.error('[SS Command] Error reading ssTools.json:', err);
    }
    if (!toolsData.tools || toolsData.tools.length === 0) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "ss.ss_197")).setFooter({
          text: cfg.footer || i18n.get(lang, "ss.ss_198")
        })]
      });
    }
    const description = toolsData.tools.map(tool => i18n.get(lang, "ss.ss_199", {
      param0: tool.name,
      param1: tool.download
    })).join('\n\n');
    const embed = new EmbedBuilder().setColor(cfg.colors?.primary || 0x7B2FBE).setTitle(i18n.get(lang, "ss.ss_200")).setDescription(description).setFooter({
      text: cfg.footer || i18n.get(lang, "ss.ss_201")
    }).setTimestamp();
    await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};