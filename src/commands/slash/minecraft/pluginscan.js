'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  queryFull
} = require('minecraft-server-util');
module.exports = {
  name: 'pluginscan',
  category: 'Minecraft',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('pluginscan').setDescription('Quét danh sách Plugin của một Server Minecraft (Yêu cầu Server bật Query)').addStringOption(option => option.setName('ip').setDescription('IP của Server Minecraft').setRequired(true)).addIntegerOption(option => option.setName('port').setDescription('Port của Server (Mặc định: 25565)').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    await interaction.deferReply();
    const ip = interaction.options.getString('ip');
    const port = interaction.options.getInteger('port') || 25565;
    try {
      const response = await queryFull(ip, port, {
        timeout: 5000
      });
      const plugins = response.plugins;
      let pluginText = i18n.get(lang, "pluginscan.pluginscan_1246");
      if (plugins && plugins.length > 0) {
        pluginText = plugins.map(p => `\`${p.name}\` ${p.version ? `(v${p.version})` : ''}`).join(', ');
      }
      const embed = new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "pluginscan.pluginscan_1247", {
        param0: ip
      })).addFields({
        name: i18n.get(lang, "pluginscan.pluginscan_1248"),
        value: response.software || i18n.get(lang, "pluginscan.pluginscan_1249"),
        inline: true
      }, {
        name: i18n.get(lang, "pluginscan.pluginscan_1250"),
        value: plugins ? plugins.length.toString() : '0',
        inline: true
      }, {
        name: i18n.get(lang, "pluginscan.pluginscan_1251"),
        value: pluginText.length > 1024 ? pluginText.slice(0, 1000) + '...' : pluginText,
        inline: false
      }).setFooter({
        text: i18n.get(lang, "pluginscan.pluginscan_1252")
      }).setTimestamp();
      await interaction.editReply({
        embeds: [embed]
      });
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setTitle(i18n.get(lang, "pluginscan.pluginscan_1253")).setDescription(i18n.get(lang, "pluginscan.pluginscan_1254", {
        param0: ip,
        param1: port
      })).setFooter({
        text: i18n.get(lang, "pluginscan.pluginscan_1255")
      });
      await interaction.editReply({
        embeds: [errEmbed]
      });
    }
  }
};