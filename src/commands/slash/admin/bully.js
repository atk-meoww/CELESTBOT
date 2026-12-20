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
  name: 'bully',
  enabled: true,
  description: 'bully.bully_94',
  category: 'Admin',
  usage: '!bully <@user|UID>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('bully').setDescription('Bật bully (xoá msg, kick voice) một user cụ thể (Admin only)').addUserOption(o => o.setName('user').setDescription('User cần bully').setRequired(true)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const guildId = interactionOrMessage.guild.id;
    const cfg = loadConfig();
    if (!isAdmin(callerId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "bully.bully_97")).setFooter({
          text: cfg.footer || i18n.get(lang, "bully.bully_98")
        })]
      });
    }
    const targetId = isSlash ? interactionOrMessage.options.getUser('user').id : args[0] ? args[0].replace(/[<@!>]/g, '') : null;
    if (!targetId) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "bully.bully_99")).setFooter({
          text: cfg.footer || i18n.get(lang, "bully.bully_100")
        })]
      });
    }
    const member = await getMember(interactionOrMessage.guild, targetId);
    if (!member) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "bully.bully_101")).setFooter({
        text: cfg.footer || i18n.get(lang, "bully.bully_102")
      })]
    });
    if (isAdmin(member.id)) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(cfg.colors?.warning || 0xFFA502).setDescription(i18n.get(lang, "bully.bully_103")).setFooter({
        text: cfg.footer || i18n.get(lang, "bully.bully_104")
      })]
    });
    await Bully.findOrCreate({
      where: {
        guildId,
        userId: targetId
      },
      defaults: {
        moderatorId: callerId
      }
    });
    const embed = new EmbedBuilder().setColor(cfg.colors?.success || 0x00D26A).setTitle(i18n.get(lang, "bully.bully_105")).setDescription(i18n.get(lang, "bully.bully_106", {
      param0: member
    })).setFooter({
      text: cfg.footer || i18n.get(lang, "bully.bully_107")
    }).setTimestamp();
    interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};