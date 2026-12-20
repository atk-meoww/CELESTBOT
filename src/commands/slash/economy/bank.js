const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
module.exports = {
  name: 'bank',
  enabled: true,
  description: 'bank.bank_859',
  category: 'Economy',
  usage: '!bank [user]',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('bank').setDescription('Xem số dư').addUserOption(o => o.setName('user').setDescription('Người dùng').setRequired(false)).setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      const target = isSlash ? interactionOrMessage.options.getUser('user') : interactionOrMessage.mentions ? interactionOrMessage.mentions.users.first() : null;
      const user = target || author;
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: user.id,
          guildId
        }
      });
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "bank.bank_862", {
        param0: user.username
      })).addFields({
        name: i18n.get(lang, "bank.bank_863"),
        value: `**${userEco.balance}** 🪙`,
        inline: true
      }, {
        name: i18n.get(lang, "bank.bank_864"),
        value: `**${userEco.bank}** 🪙`,
        inline: true
      }, {
        name: i18n.get(lang, "bank.bank_865"),
        value: `**${Number(userEco.balance) + Number(userEco.bank)}** 🪙`,
        inline: true
      }).setFooter({
        text: i18n.get(lang, "bank.bank_866")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "bank.bank_867"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};