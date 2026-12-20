const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'weekly',
  enabled: true,
  description: 'weekly.weekly_1028',
  category: 'Economy',
  usage: '!weekly',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('weekly').setDescription('Nhận lương hàng tuần').setDMPermission(false),
  cooldown: 604800,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: author.id,
          guildId
        }
      });
      userEco.balance += 1000;
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "weekly.weekly_1030")).setDescription(i18n.get(lang, "weekly.weekly_1031")).setFooter({
        text: i18n.get(lang, "weekly.weekly_1032")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "weekly.weekly_1033"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};