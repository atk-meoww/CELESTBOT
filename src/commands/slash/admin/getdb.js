const {
  EmbedBuilder,
  SlashCommandBuilder,
  AttachmentBuilder
} = require('discord.js');
const {
  isOwner,
  loadConfig
} = require('../../../handlers/utils');
const path = require('path');
const fs = require('fs');
module.exports = {
  name: 'getdb',
  enabled: true,
  description: 'getdb.getdb_116',
  category: 'Admin',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('getdb').setDescription('Tải file Database SQLite (Chỉ dành cho Owner)').setDMPermission(false),
  cooldown: 30,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const cfg = loadConfig();
    if (!isOwner(callerId)) {
      const errEmbed = new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "getdb.getdb_118")).setFooter({
        text: cfg.footer || i18n.get(lang, "getdb.getdb_119")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    if (isSlash) await interactionOrMessage.deferReply({
      flags: 64
    });
    const dbPath = path.join(__dirname, '..', '..', '..', '..', 'database.sqlite');
    if (!fs.existsSync(dbPath)) {
      const msg = i18n.get(lang, "getdb.getdb_120");
      return isSlash ? interactionOrMessage.editReply({
        content: msg
      }) : interactionOrMessage.reply({
        content: msg
      });
    }
    try {
      const stats = fs.statSync(dbPath);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      if (stats.size > 25 * 1024 * 1024) {
        const msg = i18n.get(lang, "getdb.getdb_121", {
          param0: fileSizeMB
        });
        return isSlash ? interactionOrMessage.editReply({
          content: msg
        }) : interactionOrMessage.reply({
          content: msg
        });
      }
      const attachment = new AttachmentBuilder(dbPath, {
        name: 'database.sqlite'
      });
      const embed = new EmbedBuilder().setColor('#2ecc71').setTitle('💾 Database Backup').setDescription(i18n.get(lang, "getdb.getdb_122", {
        param0: fileSizeMB
      })).setFooter({
        text: cfg.footer || i18n.get(lang, "getdb.getdb_123")
      }).setTimestamp();
      if (isSlash) {
        await interactionOrMessage.editReply({
          embeds: [embed],
          files: [attachment]
        });
      } else {
        await interactionOrMessage.author.send({
          embeds: [embed],
          files: [attachment]
        });
        await interactionOrMessage.reply(i18n.get(lang, "getdb.getdb_124"));
      }
    } catch (e) {
      console.error(e);
      const msg = i18n.get(lang, "getdb.getdb_125") + e.message;
      return isSlash ? interactionOrMessage.editReply({
        content: msg
      }) : interactionOrMessage.reply({
        content: msg
      });
    }
  }
};