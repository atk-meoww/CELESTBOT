const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  isOwner,
  getMember,
  removeAdminConfig,
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'removeadmin',
  enabled: true,
  description: 'removeadmin.removeadmin_149',
  category: 'Admin',
  usage: '!removeadmin <@user|UID>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('removeadmin').setDescription('Xóa admin bot').addUserOption(o => o.setName('user').setDescription('User cần xóa khỏi Admin Bot').setRequired(true)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const cfg = loadConfig();
    if (!isOwner(callerId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "removeadmin.removeadmin_152")).setFooter({
          text: cfg.footer || i18n.get(lang, "removeadmin.removeadmin_153")
        })]
      });
    }
    const targetId = isSlash ? interactionOrMessage.options.getUser('user').id : args[0] ? args[0].replace(/[<@!>]/g, '') : null;
    if (!targetId) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "removeadmin.removeadmin_154")).setFooter({
          text: cfg.footer || i18n.get(lang, "removeadmin.removeadmin_155")
        })]
      });
    }
    const member = await getMember(interactionOrMessage.guild, targetId);
    if (!member) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "removeadmin.removeadmin_156")).setFooter({
        text: cfg.footer || i18n.get(lang, "removeadmin.removeadmin_157")
      })]
    });
    removeAdminConfig(member.id);
    const embed = new EmbedBuilder().setColor(cfg.colors?.success || 0x00D26A).setTitle(i18n.get(lang, "removeadmin.removeadmin_158")).setDescription(i18n.get(lang, "removeadmin.removeadmin_159", {
      param0: member
    })).setFooter({
      text: cfg.footer || i18n.get(lang, "removeadmin.removeadmin_160")
    }).setTimestamp();
    interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};