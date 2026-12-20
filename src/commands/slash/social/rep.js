'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Reputation = require('../../../models/Reputation');
module.exports = {
  name: 'rep',
  description: 'rep.rep_1969',
  category: 'Social',
  data: new SlashCommandBuilder().setName('rep').setDescription('Tặng 1 điểm uy tín cho người khác').addUserOption(opt => opt.setName('user').setDescription('Người nhận điểm uy tín').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const isSlash = typeof interactionOrMessage.isChatInputCommand === 'function' && interactionOrMessage.isChatInputCommand();
      const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
      const guildId = interactionOrMessage.guild.id;
      let targetUser;
      if (isSlash) {
        targetUser = interactionOrMessage.options.getUser('user');
      } else {
        const arg = args[0];
        if (!arg) return interactionOrMessage.reply(i18n.get(lang, "rep.rep_1972"));
        const id = arg.replace(/[<@!>]/g, '');
        targetUser = client.users.cache.get(id) || (await client.users.fetch(id).catch(() => null));
      }
      if (!targetUser) return interactionOrMessage.reply(i18n.get(lang, "rep.rep_1973"));
      if (targetUser.id === author.id) return interactionOrMessage.reply(i18n.get(lang, "rep.rep_1974"));
      if (targetUser.bot) return interactionOrMessage.reply(i18n.get(lang, "rep.rep_1975"));
      const lastRep = await Reputation.findOne({
        where: {
          fromId: author.id,
          guildId
        },
        order: [['createdAt', 'DESC']]
      });
      if (lastRep) {
        const now = new Date();
        const diff = now.getTime() - lastRep.createdAt.getTime();
        const cooldown = 12 * 60 * 60 * 1000;
        if (diff < cooldown) {
          const remain = cooldown - diff;
          const hours = Math.floor(remain / (1000 * 60 * 60));
          const mins = Math.floor(remain % (1000 * 60 * 60) / (1000 * 60));
          return interactionOrMessage.reply(i18n.get(lang, "rep.rep_1976", {
            param0: hours,
            param1: mins
          }));
        }
      }
      await Reputation.create({
        fromId: author.id,
        toId: targetUser.id,
        guildId
      });
      const repCount = await Reputation.count({
        where: {
          toId: targetUser.id,
          guildId
        }
      });
      const embed = new EmbedBuilder().setColor('#f1c40f').setTitle(i18n.get(lang, "rep.rep_1977")).setDescription(i18n.get(lang, "rep.rep_1978", {
        param0: author.id,
        param1: targetUser.id,
        param2: repCount
      }));
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      interactionOrMessage.reply(i18n.get(lang, "rep.rep_1979")).catch(() => {});
    }
  }
};