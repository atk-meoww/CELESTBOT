const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'beg',
  enabled: true,
  description: 'beg.beg_868',
  category: 'Economy',
  usage: '!beg',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('beg').setDescription('Xin tiền').setDMPermission(false),
  cooldown: 1800,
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
      const amount = Math.floor(Math.random() * 41) + 10;
      userEco.balance += amount;
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "beg.beg_870")).setDescription(i18n.get(lang, "beg.beg_871", {
        param0: amount
      })).setFooter({
        text: i18n.get(lang, "beg.beg_872")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "beg.beg_873"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};