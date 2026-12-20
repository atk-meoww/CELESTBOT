const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'give',
  enabled: true,
  description: 'give.give_947',
  category: 'Economy',
  usage: '!give <@user> <amount>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('give').setDescription('Thêm tiền cho người dùng (Admin)').addUserOption(o => o.setName('user').setDescription('Người dùng').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Số tiền').setRequired(true)).setDMPermission(false),
  cooldown: 0,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      if (!interactionOrMessage.member.permissions.has('Administrator')) return interactionOrMessage.reply({
        content: i18n.get(lang, "give.give_951"),
        flags: 64
      });
      const target = isSlash ? interactionOrMessage.options.getUser('user') : interactionOrMessage.mentions ? interactionOrMessage.mentions.users.first() : null;
      let amount = isSlash ? interactionOrMessage.options.getInteger('amount') : parseInt(args[1]);
      if (!target || isNaN(amount) || amount <= 0) return interactionOrMessage.reply({
        content: i18n.get(lang, "give.give_952"),
        flags: 64
      });
      const guildId = interactionOrMessage.guild.id;
      const [targetEco] = await Economy.findOrCreate({
        where: {
          userId: target.id,
          guildId
        }
      });
      targetEco.balance += amount;
      await targetEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "give.give_953")).setDescription(i18n.get(lang, "give.give_954", {
        param0: amount,
        param1: target.username
      })).setFooter({
        text: i18n.get(lang, "give.give_955")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "give.give_956"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};