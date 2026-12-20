const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'hunt',
  enabled: true,
  description: 'hunt.hunt_957',
  category: 'Economy',
  usage: '!hunt',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('hunt').setDescription('Đi săn kiếm tiền').setDMPermission(false),
  cooldown: 7200,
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
      const amount = Math.floor(Math.random() * 171) + 80;
      userEco.balance += amount;
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0xFF8C00).setTitle(i18n.get(lang, "hunt.hunt_959")).setDescription(i18n.get(lang, "hunt.hunt_960", {
        param0: amount
      })).setFooter({
        text: i18n.get(lang, "hunt.hunt_961")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "hunt.hunt_962"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};