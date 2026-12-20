const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Level = require('../../../models/Level');
const {
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'leaderboard',
  enabled: true,
  description: 'leaderboard.leaderboard_971',
  category: 'Ranking',
  aliases: ['lb', 'top'],
  usage: '!leaderboard',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Bảng xếp hạng cấp độ của server').setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const cfg = loadConfig();
    const guildId = interactionOrMessage.guild.id;
    const author = !interactionOrMessage.content ? interactionOrMessage.user : interactionOrMessage.author;
    const topUsers = await Level.findAll({
      where: {
        guildId
      },
      order: [['level', 'DESC'], ['xp', 'DESC']],
      limit: 10
    });
    if (topUsers.length === 0) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.warning || 0xFFA502).setDescription(i18n.get(lang, "leaderboard.leaderboard_973")).setFooter({
          text: cfg.footer || i18n.get(lang, "leaderboard.leaderboard_974")
        })]
      });
    }
    let description = '';
    for (let i = 0; i < topUsers.length; i++) {
      const u = topUsers[i];
      let medal = '🏅';
      if (i === 0) medal = '🥇';
      if (i === 1) medal = '🥈';
      if (i === 2) medal = '🥉';
      description += i18n.get(lang, "leaderboard.leaderboard_975", {
        param0: medal,
        param1: i + 1,
        param2: u.userId,
        param3: u.level,
        param4: u.xp
      });
    }
    const embed = new EmbedBuilder().setColor(cfg.colors?.gold || 0xFFD700).setTitle(i18n.get(lang, "leaderboard.leaderboard_976", {
      param0: interactionOrMessage.guild.name
    })).setThumbnail(interactionOrMessage.guild.iconURL({
      dynamic: true
    })).setDescription(description).setFooter({
      text: cfg.footer || i18n.get(lang, "leaderboard.leaderboard_977"),
      iconURL: author.displayAvatarURL()
    }).setTimestamp();
    await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};