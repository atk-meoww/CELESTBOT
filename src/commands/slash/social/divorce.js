'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  Op
} = require('sequelize');
const Marriage = require('../../../models/Marriage');
module.exports = {
  name: 'divorce',
  description: 'divorce.divorce_1912',
  category: 'Social',
  data: new SlashCommandBuilder().setName('divorce').setDescription('Ly hôn với người hiện tại').setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const isSlash = typeof interactionOrMessage.isChatInputCommand === 'function' && interactionOrMessage.isChatInputCommand();
      const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
      const guildId = interactionOrMessage.guild.id;
      const marriage = await Marriage.findOne({
        where: {
          guildId,
          [Op.or]: [{
            user1Id: author.id
          }, {
            user2Id: author.id
          }]
        }
      });
      if (!marriage) {
        return interactionOrMessage.reply(i18n.get(lang, "divorce.divorce_1914"));
      }
      await marriage.destroy();
      const partnerId = marriage.user1Id === author.id ? marriage.user2Id : marriage.user1Id;
      const embed = new EmbedBuilder().setColor('#e74c3c').setTitle(i18n.get(lang, "divorce.divorce_1915")).setDescription(i18n.get(lang, "divorce.divorce_1916", {
        param0: author.id,
        param1: partnerId
      }));
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      interactionOrMessage.reply(i18n.get(lang, "divorce.divorce_1917")).catch(() => {});
    }
  }
};