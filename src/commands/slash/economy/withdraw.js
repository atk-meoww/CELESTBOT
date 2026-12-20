const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'withdraw',
  enabled: true,
  description: 'withdraw.withdraw_1034',
  category: 'Economy',
  usage: 'withdraw.withdraw_1035',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('withdraw').setDescription('Rút tiền từ ngân hàng').addStringOption(o => o.setName('amount').setDescription('Số tiền hoặc all').setRequired(true)).setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      let amountStr = isSlash ? interactionOrMessage.options.getString('amount') : args[0];
      if (!amountStr) return interactionOrMessage.reply({
        content: i18n.get(lang, "withdraw.withdraw_1038"),
        flags: 64
      });
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: author.id,
          guildId
        }
      });
      let amount = 0;
      if (amountStr.toLowerCase() === 'all') amount = userEco.bank;else amount = parseInt(amountStr);
      if (isNaN(amount) || amount <= 0) return interactionOrMessage.reply({
        content: i18n.get(lang, "withdraw.withdraw_1039"),
        flags: 64
      });
      if (userEco.bank < amount) return interactionOrMessage.reply({
        content: i18n.get(lang, "withdraw.withdraw_1040"),
        flags: 64
      });
      userEco.bank -= amount;
      userEco.balance += amount;
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "withdraw.withdraw_1041")).setDescription(i18n.get(lang, "withdraw.withdraw_1042", {
        param0: amount
      })).setFooter({
        text: i18n.get(lang, "withdraw.withdraw_1043")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "withdraw.withdraw_1044"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};