'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const {
  Op
} = require('sequelize');
const Marriage = require('../../../models/Marriage');
module.exports = {
  name: 'marry',
  description: 'marry.marry_1926',
  category: 'Social',
  data: new SlashCommandBuilder().setName('marry').setDescription('Gửi lời cầu hôn đến một người').addUserOption(opt => opt.setName('user').setDescription('Người bạn muốn cưới').setRequired(true)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const isSlash = typeof interactionOrMessage.isChatInputCommand === 'function' && interactionOrMessage.isChatInputCommand();
      const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
      let targetUser;
      if (isSlash) {
        targetUser = interactionOrMessage.options.getUser('user');
      } else {
        const arg = args[0];
        if (!arg) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1929"));
        const id = arg.replace(/[<@!>]/g, '');
        targetUser = client.users.cache.get(id) || (await client.users.fetch(id).catch(() => null));
      }
      if (!targetUser) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1930"));
      if (targetUser.id === author.id) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1931"));
      if (targetUser.bot) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1932"));
      const guildId = interactionOrMessage.guild.id;
      const authorMarriage = await Marriage.findOne({
        where: {
          guildId,
          [Op.or]: [{
            user1Id: author.id
          }, {
            user2Id: author.id
          }]
        }
      });
      if (authorMarriage) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1933"));
      const targetMarriage = await Marriage.findOne({
        where: {
          guildId,
          [Op.or]: [{
            user1Id: targetUser.id
          }, {
            user2Id: targetUser.id
          }]
        }
      });
      if (targetMarriage) return interactionOrMessage.reply(i18n.get(lang, "marry.marry_1934"));
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('accept_marriage').setLabel(i18n.get(lang, "marry.marry_1935")).setStyle(ButtonStyle.Success).setEmoji('💍'), new ButtonBuilder().setCustomId('decline_marriage').setLabel(i18n.get(lang, "marry.marry_1936")).setStyle(ButtonStyle.Danger).setEmoji('💔'));
      const embed = new EmbedBuilder().setColor('#FFC0CB').setTitle(i18n.get(lang, "marry.marry_1937")).setDescription(i18n.get(lang, "marry.marry_1938", {
        param0: targetUser.id,
        param1: author.id
      })).setFooter({
        text: i18n.get(lang, "marry.marry_1939")
      });
      const msg = await interactionOrMessage.reply({
        content: `<@${targetUser.id}>`,
        embeds: [embed],
        components: [row],
        fetchReply: true
      });
      const filter = i => i.user.id === targetUser.id;
      const collector = msg.createMessageComponentCollector({
        filter,
        time: 60000
      });
      collector.on('collect', async i => {
        if (i.customId === 'accept_marriage') {
          await Marriage.create({
            user1Id: author.id,
            user2Id: targetUser.id,
            guildId
          });
          const successEmbed = new EmbedBuilder().setColor('#2ecc71').setTitle(i18n.get(lang, "marry.marry_1940")).setDescription(i18n.get(lang, "marry.marry_1941", {
            param0: author.id,
            param1: targetUser.id
          }));
          await i.update({
            embeds: [successEmbed],
            components: []
          });
          collector.stop('accepted');
        } else if (i.customId === 'decline_marriage') {
          const declineEmbed = new EmbedBuilder().setColor('#e74c3c').setTitle(i18n.get(lang, "marry.marry_1942")).setDescription(i18n.get(lang, "marry.marry_1943", {
            param0: targetUser.id,
            param1: author.id
          }));
          await i.update({
            embeds: [declineEmbed],
            components: []
          });
          collector.stop('declined');
        }
      });
      collector.on('end', (collected, reason) => {
        if (reason === 'time') {
          const timeoutEmbed = new EmbedBuilder().setColor('#95a5a6').setDescription(i18n.get(lang, "marry.marry_1944", {
            param0: targetUser.id
          }));
          if (isSlash) interactionOrMessage.editReply({
            embeds: [timeoutEmbed],
            components: []
          }).catch(() => {});else msg.edit({
            embeds: [timeoutEmbed],
            components: []
          }).catch(() => {});
        }
      });
    } catch (error) {
      console.error(error);
      interactionOrMessage.reply(i18n.get(lang, "marry.marry_1945")).catch(() => {});
    }
  }
};