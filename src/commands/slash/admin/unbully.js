const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  isAdmin,
  getMember,
  loadConfig
} = require('../../../handlers/utils');
const Bully = require('../../../models/Bully');
module.exports = {
  name: 'unbully',
  enabled: true,
  description: 'unbully.unbully_424',
  category: 'Admin',
  usage: '!unbully <@user|UID>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('unbully').setDescription('Ngừng bully một user cụ thể (Admin only)').addUserOption(o => o.setName('user').setDescription('User cần ngừng bully').setRequired(true)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const guildId = interactionOrMessage.guild?.id;
    const cfg = loadConfig();
    if (!isAdmin(callerId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "unbully.unbully_427")).setFooter({
          text: cfg.footer || i18n.get(lang, "unbully.unbully_428")
        })]
      });
    }
    const targetId = isSlash ? interactionOrMessage.options.getUser('user')?.id : args[0] ? args[0].replace(/[<@!>]/g, '') : null;
    if (!targetId) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "unbully.unbully_429")).setFooter({
          text: cfg.footer || i18n.get(lang, "unbully.unbully_430")
        })]
      });
    }
    const deleted = await Bully.destroy({
      where: {
        guildId,
        userId: targetId
      }
    });
    if (deleted === 0) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.warning || 0xFFA502).setDescription(i18n.get(lang, "unbully.unbully_431")).setFooter({
          text: cfg.footer || i18n.get(lang, "unbully.unbully_432")
        })]
      });
    }
    const embed = new EmbedBuilder().setColor(cfg.colors?.success || 0x00D26A).setTitle(i18n.get(lang, "unbully.unbully_433")).setDescription(i18n.get(lang, "unbully.unbully_434", {
      param0: targetId
    })).setFooter({
      text: cfg.footer || i18n.get(lang, "unbully.unbully_435")
    }).setTimestamp();
    interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};