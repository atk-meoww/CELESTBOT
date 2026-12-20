const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const {
  sequelize
} = require('../../../utils/db');
module.exports = {
  name: 'baltop',
  enabled: true,
  description: 'baltop.baltop_853',
  category: 'Economy',
  usage: '!baltop',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('baltop').setDescription('Bảng xếp hạng đại gia').setDMPermission(false),
  cooldown: 10,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const guildId = interactionOrMessage.guild.id;
      const topUsers = await Economy.findAll({
        where: {
          guildId
        },
        order: [[sequelize.literal('(balance + bank)'), 'DESC']],
        limit: 10
      });
      if (!topUsers.length) return interactionOrMessage.reply({
        content: i18n.get(lang, "baltop.baltop_855"),
        flags: 64
      });
      const embed = new EmbedBuilder().setColor(0xFFD700).setTitle(i18n.get(lang, "baltop.baltop_856")).setFooter({
        text: i18n.get(lang, "baltop.baltop_857")
      });
      let desc = '';
      for (let i = 0; i < topUsers.length; i++) {
        const u = topUsers[i];
        const total = Number(u.balance) + Number(u.bank);
        desc += `**#${i + 1}** <@${u.userId}> - ${total} 🪙\n`;
      }
      embed.setDescription(desc);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "baltop.baltop_858"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};