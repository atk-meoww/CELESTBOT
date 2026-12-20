const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  isOwner,
  getMember,
  addAdminConfig,
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'addadmin',
  enabled: true,
  description: 'addadmin.addadmin_1',
  category: 'Admin',
  usage: '!addadmin <@user|UID>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('addadmin').setDescription('Thêm admin bot').addUserOption(o => o.setName('user').setDescription('User cần thêm làm Admin Bot').setRequired(true)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const cfg = loadConfig();
    if (!isOwner(callerId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "addadmin.addadmin_4")).setFooter({
          text: cfg.footer || i18n.get(lang, "addadmin.addadmin_5")
        })]
      });
    }
    const targetId = isSlash ? interactionOrMessage.options.getUser('user').id : args[0] ? args[0].replace(/[<@!>]/g, '') : null;
    if (!targetId) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "addadmin.addadmin_6")).setFooter({
          text: cfg.footer || i18n.get(lang, "addadmin.addadmin_7")
        })]
      });
    }
    const member = await getMember(interactionOrMessage.guild, targetId);
    if (!member) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "addadmin.addadmin_8")).setFooter({
        text: cfg.footer || i18n.get(lang, "addadmin.addadmin_9")
      })]
    });
    if (isOwner(member.id)) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(cfg.colors?.warning || 0xFFA502).setDescription(i18n.get(lang, "addadmin.addadmin_10")).setFooter({
        text: cfg.footer || i18n.get(lang, "addadmin.addadmin_11")
      })]
    });
    addAdminConfig(member.id);
    const embed = new EmbedBuilder().setColor(cfg.colors?.success || 0x00D26A).setTitle(i18n.get(lang, "addadmin.addadmin_12")).setDescription(i18n.get(lang, "addadmin.addadmin_13", {
      param0: member
    })).setFooter({
      text: cfg.footer || i18n.get(lang, "addadmin.addadmin_14")
    }).setTimestamp();
    interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};