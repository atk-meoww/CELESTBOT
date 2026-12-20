const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'fish',
  enabled: true,
  description: 'fish.fish_930',
  category: 'Economy',
  usage: '!fish',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('fish').setDescription('Câu cá kiếm tiền').setDMPermission(false),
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
      const amount = Math.floor(Math.random() * 151) + 50;
      userEco.balance += amount;
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0x00AFFF).setTitle(i18n.get(lang, "fish.fish_932")).setDescription(i18n.get(lang, "fish.fish_933", {
        param0: amount
      })).setFooter({
        text: i18n.get(lang, "fish.fish_934")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "fish.fish_935"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};