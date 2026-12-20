'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  Op
} = require('sequelize');
const Profile = require('../../../models/Profile');
const Marriage = require('../../../models/Marriage');
const Reputation = require('../../../models/Reputation');
module.exports = {
  name: 'profile',
  aliases: ['pro', 'userinfo'],
  description: 'profile.profile_1953',
  category: 'Social',
  data: new SlashCommandBuilder().setName('profile').setDescription('Xem hồ sơ cá nhân của bạn hoặc người khác').addUserOption(opt => opt.setName('user').setDescription('Người bạn muốn xem').setRequired(false)).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const isSlash = typeof interactionOrMessage.isChatInputCommand === 'function' && interactionOrMessage.isChatInputCommand();
      const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
      let targetUser = author;
      if (isSlash) {
        const optUser = interactionOrMessage.options.getUser('user');
        if (optUser) targetUser = optUser;
      } else {
        const arg = args[0];
        if (arg) {
          const id = arg.replace(/[<@!>]/g, '');
          const fetched = client.users.cache.get(id) || (await client.users.fetch(id).catch(() => null));
          if (fetched) targetUser = fetched;
        }
      }
      const guildId = interactionOrMessage.guild.id;
      let [profile] = await Profile.findOrCreate({
        where: {
          userId: targetUser.id,
          guildId
        },
        defaults: {
          bio: i18n.get(lang, "profile.profile_1956")
        }
      });
      const marriage = await Marriage.findOne({
        where: {
          guildId,
          [Op.or]: [{
            user1Id: targetUser.id
          }, {
            user2Id: targetUser.id
          }]
        }
      });
      let partnerText = i18n.get(lang, "profile.profile_1957");
      if (marriage) {
        const partnerId = marriage.user1Id === targetUser.id ? marriage.user2Id : marriage.user1Id;
        const timeOffset = Math.floor(marriage.marriedAt.getTime() / 1000);
        partnerText = i18n.get(lang, "profile.profile_1958", {
          param0: partnerId,
          param1: timeOffset
        });
      }
      const repCount = await Reputation.count({
        where: {
          toId: targetUser.id,
          guildId
        }
      });
      const embed = new EmbedBuilder().setColor(targetUser.hexAccentColor || '#9b59b6').setAuthor({
        name: i18n.get(lang, "profile.profile_1959", {
          param0: targetUser.username
        }),
        iconURL: targetUser.displayAvatarURL()
      }).setThumbnail(targetUser.displayAvatarURL({
        size: 1024
      })).addFields({
        name: i18n.get(lang, "profile.profile_1960"),
        value: profile.bio || i18n.get(lang, "profile.profile_1961"),
        inline: false
      }, {
        name: i18n.get(lang, "profile.profile_1962"),
        value: partnerText,
        inline: false
      }, {
        name: i18n.get(lang, "profile.profile_1963"),
        value: i18n.get(lang, "profile.profile_1964", {
          param0: repCount
        }),
        inline: true
      }, {
        name: i18n.get(lang, "profile.profile_1965"),
        value: profile.badges && profile.badges.length ? profile.badges.join(' ') : i18n.get(lang, "profile.profile_1966"),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "profile.profile_1967")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (error) {
      console.error(error);
      interactionOrMessage.reply(i18n.get(lang, "profile.profile_1968")).catch(() => {});
    }
  }
};