'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'dashboard',
  aliases: ['dashboard'],
  description: 'dashboard.dashboard_108',
  category: 'Admin',
  data: new SlashCommandBuilder().setName('dashboard').setDescription('Lấy link truy cập Dashboard (Chỉ dành cho Owner)'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (actor.id !== process.env.OWNER_ID) {
      const msg = i18n.get(lang, "dashboard.dashboard_110");
      if (isSlash) {
        return interactionOrMessage.reply({
          content: msg,
          flags: 64
        });
      } else {
        const replyMsg = await interactionOrMessage.reply(msg).catch(() => null);
        if (replyMsg) setTimeout(() => replyMsg.delete().catch(() => {}), 5000);
        return;
      }
    }
    const port = process.env.DASHBOARD_PORT || 3000;
    let url = `http://localhost:${port}`;
    if (process.env.NGROK_DOMAIN) {
      url = `https://${process.env.NGROK_DOMAIN}`;
    } else if (process.env.DASHBOARD_URL) {
      url = process.env.DASHBOARD_URL;
    }
    const embed = new EmbedBuilder().setColor('#5865F2').setTitle(i18n.get(lang, "dashboard.dashboard_111")).setDescription(i18n.get(lang, "dashboard.dashboard_112", {
      param0: url
    })).setFooter({
      text: i18n.get(lang, "dashboard.dashboard_113")
    }).setTimestamp();
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [embed],
        flags: 64
      });
    } else {
      try {
        await actor.send({
          embeds: [embed]
        });
        const replyMsg = await interactionOrMessage.reply(i18n.get(lang, "dashboard.dashboard_114"));
        setTimeout(() => {
          replyMsg.delete().catch(() => {});
          interactionOrMessage.delete().catch(() => {});
        }, 5000);
      } catch (err) {
        const replyMsg = await interactionOrMessage.reply(i18n.get(lang, "dashboard.dashboard_115"));
        setTimeout(() => replyMsg.delete().catch(() => {}), 5000);
      }
    }
  }
};