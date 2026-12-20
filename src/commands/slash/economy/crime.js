const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'crime',
  enabled: true,
  description: 'crime.crime_903',
  category: 'Economy',
  usage: '!crime',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('crime').setDescription('Làm việc phạm pháp').setDMPermission(false),
  cooldown: 14400,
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
      const win = Math.random() < 0.45;
      if (win) {
        const amount = Math.floor(Math.random() * 251) + 150;
        userEco.balance += amount;
        await userEco.save();
        const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "crime.crime_905")).setDescription(i18n.get(lang, "crime.crime_906", {
          param0: amount
        })).setFooter({
          text: i18n.get(lang, "crime.crime_907")
        });
        return interactionOrMessage.reply({
          embeds: [embed]
        });
      } else {
        const penalty = Math.floor(Math.random() * 201) + 100;
        userEco.balance = Math.max(0, userEco.balance - penalty);
        await userEco.save();
        const embed = new EmbedBuilder().setColor(0xFF0000).setTitle(i18n.get(lang, "crime.crime_908")).setDescription(i18n.get(lang, "crime.crime_909", {
          param0: penalty
        })).setFooter({
          text: i18n.get(lang, "crime.crime_910")
        });
        return interactionOrMessage.reply({
          embeds: [embed]
        });
      }
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "crime.crime_911"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};