'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Marriage = require('../../../models/Marriage');
module.exports = {
  name: 'marrylist',
  description: 'marrylist.marrylist_1946',
  category: 'Social',
  data: new SlashCommandBuilder().setName('marrylist').setDescription('Xem danh sách các cặp đôi đã kết hôn trong server').setDMPermission(false),
  async execute(interactionOrMessage) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const guildId = interactionOrMessage.guild.id;
      const marriages = await Marriage.findAll({
        where: {
          guildId
        },
        order: [['marriedAt', 'ASC']],
        limit: 10
      });
      if (marriages.length === 0) {
        return interactionOrMessage.reply(i18n.get(lang, "marrylist.marrylist_1948"));
      }
      const list = marriages.map((m, index) => {
        const timeOffset = Math.floor(m.marriedAt.getTime() / 1000);
        return i18n.get(lang, "marrylist.marrylist_1949", {
          param0: index + 1,
          param1: m.user1Id,
          param2: m.user2Id,
          param3: timeOffset
        });
      }).join('\n\n');
      const embed = new EmbedBuilder().setColor('#FFC0CB').setTitle(i18n.get(lang, "marrylist.marrylist_1950", {
        param0: interactionOrMessage.guild.name
      })).setDescription(list).setFooter({
        text: i18n.get(lang, "marrylist.marrylist_1951")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      interactionOrMessage.reply(i18n.get(lang, "marrylist.marrylist_1952")).catch(() => {});
    }
  }
};