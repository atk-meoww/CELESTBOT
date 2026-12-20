const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'gift',
  enabled: true,
  description: 'gift.gift_936',
  category: 'Economy',
  usage: '!gift <@user> <amount>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('gift').setDescription('Chuyển tiền cho người khác').addUserOption(o => o.setName('target').setDescription('Người nhận').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Số tiền').setRequired(true)).setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      const target = isSlash ? interactionOrMessage.options.getUser('target') : interactionOrMessage.mentions ? interactionOrMessage.mentions.users.first() : null;
      let amount = isSlash ? interactionOrMessage.options.getInteger('amount') : parseInt(args[1]);
      if (!target || isNaN(amount) || amount <= 0) return interactionOrMessage.reply({
        content: i18n.get(lang, "gift.gift_940"),
        flags: 64
      });
      if (target.bot || target.id === author.id) return interactionOrMessage.reply({
        content: i18n.get(lang, "gift.gift_941"),
        flags: 64
      });
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: author.id,
          guildId
        }
      });
      const [targetEco] = await Economy.findOrCreate({
        where: {
          userId: target.id,
          guildId
        }
      });
      if (userEco.balance < amount) return interactionOrMessage.reply({
        content: i18n.get(lang, "gift.gift_942"),
        flags: 64
      });
      userEco.balance -= amount;
      targetEco.balance += amount;
      await userEco.save();
      await targetEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "gift.gift_943")).setDescription(i18n.get(lang, "gift.gift_944", {
        param0: amount,
        param1: target.username
      })).setFooter({
        text: i18n.get(lang, "gift.gift_945")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "gift.gift_946"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};