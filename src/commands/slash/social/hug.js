const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  getMember,
  loadConfig
} = require('../../../handlers/utils');
const axios = require('axios');
module.exports = {
  name: 'hug',
  enabled: true,
  description: 'hug.hug_1918',
  category: 'Social',
  usage: '!hug <@user>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('hug').setDescription('Trao một cái ôm ấm áp cho ai đó').addUserOption(o => o.setName('user').setDescription('Người bạn muốn ôm').setRequired(true)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const cfg = loadConfig();
    let targetId = '';
    if (isSlash) {
      targetId = interactionOrMessage.options.getUser('user').id;
    } else {
      targetId = args[0] ? args[0].replace(/[<@!>]/g, '') : null;
    }
    if (!targetId) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "hug.hug_1921"))]
      });
    }
    const member = await getMember(interactionOrMessage.guild, targetId);
    if (!member) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "hug.hug_1922"))]
      });
    }
    if (member.id === author.id) {
      return interactionOrMessage.reply({
        content: i18n.get(lang, "hug.hug_1923")
      });
    }
    let gifUrl = 'https://media.giphy.com/media/3M4NpbLCTxBqU/giphy.gif';
    try {
      const res = await axios.get('https://nekos.best/api/v2/hug');
      if (res.data && res.data.results && res.data.results.length > 0) {
        gifUrl = res.data.results[0].url;
      }
    } catch (e) {}
    const embed = new EmbedBuilder().setColor(cfg.colors?.primary || 0x7B2FBE).setDescription(i18n.get(lang, "hug.hug_1924", {
      param0: author.username,
      param1: member.user.username
    })).setImage(gifUrl).setFooter({
      text: i18n.get(lang, "hug.hug_1925")
    }).setTimestamp();
    await interactionOrMessage.reply({
      content: `<@${member.id}>`,
      embeds: [embed]
    });
  }
};