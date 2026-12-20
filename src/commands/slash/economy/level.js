const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Level = require('../../../models/Level');
const {
  getMember,
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'level',
  enabled: true,
  description: 'level.level_978',
  category: 'Ranking',
  aliases: ['rank', 'xp'],
  usage: '!level [@user]',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('level').setDescription('Xem cấp độ và XP của bạn hoặc người khác').addUserOption(o => o.setName('user').setDescription('Người bạn muốn xem cấp độ').setRequired(false)).setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const cfg = loadConfig();
    let targetId = author.id;
    if (isSlash) {
      const u = interactionOrMessage.options.getUser('user');
      if (u) targetId = u.id;
    } else {
      if (args[0]) {
        targetId = args[0].replace(/[<@!>]/g, '');
      }
    }
    const member = await getMember(interactionOrMessage.guild, targetId);
    if (!member) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "level.level_981")).setFooter({
          text: cfg.footer || i18n.get(lang, "level.level_982")
        })]
      });
    }
    const doc = await Level.findOne({
      where: {
        guildId: interactionOrMessage.guild.id,
        userId: member.id
      }
    });
    const xp = doc ? doc.xp : 0;
    const level = doc ? doc.level : 0;
    const nextXp = level * 100 + 100;
    const percent = Math.floor(xp / nextXp * 100);
    const progressLen = 15;
    const filled = Math.round(percent / 100 * progressLen);
    const progressBar = '█'.repeat(filled) + '░'.repeat(progressLen - filled);
    const allUsers = await Level.findAll({
      where: {
        guildId: interactionOrMessage.guild.id
      },
      order: [['level', 'DESC'], ['xp', 'DESC']]
    });
    const rank = allUsers.findIndex(u => u.userId === member.id) + 1;
    const rankStr = rank > 0 ? `#${rank}` : i18n.get(lang, "level.level_983");
    const embed = new EmbedBuilder().setColor(cfg.colors?.primary || 0x7B2FBE).setTitle(i18n.get(lang, "level.level_984", {
      param0: member.user.username
    })).setThumbnail(member.user.displayAvatarURL({
      dynamic: true,
      size: 256
    })).addFields({
      name: i18n.get(lang, "level.level_985"),
      value: `**${level}**`,
      inline: true
    }, {
      name: i18n.get(lang, "level.level_986"),
      value: `**${xp}** / ${nextXp} XP`,
      inline: true
    }, {
      name: i18n.get(lang, "level.level_987"),
      value: `**${rankStr}**`,
      inline: true
    }, {
      name: i18n.get(lang, "level.level_988", {
        param0: percent
      }),
      value: `\`${progressBar}\``,
      inline: false
    }).setFooter({
      text: cfg.footer || i18n.get(lang, "level.level_989")
    }).setTimestamp();
    await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};