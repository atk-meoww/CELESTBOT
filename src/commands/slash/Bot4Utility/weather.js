'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const fetch = require('node-fetch');
module.exports = {
  name: 'weather',
  aliases: ['thoitiet'],
  category: 'Bot4Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('weather').setDescription('Xem thời tiết hiện tại (wttr.in)').addStringOption(option => option.setName('location').setDescription('Tên thành phố/địa điểm').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const location = isSlash ? interaction.options.getString('location') : args.join(' ');
    if (!location) {
      return isSlash ? interaction.reply(i18n.get(lang, "weather.weather_653")) : interaction.reply(i18n.get(lang, "weather.weather_654"));
    }
    if (isSlash) await interaction.deferReply();
    try {
      const res = await fetch(`https://wttr.in/${encodeURIComponent(location)}?format=j1`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      const current = data.current_condition[0];
      const temp = current.temp_C;
      const feelsLike = current.FeelsLikeC;
      const humidity = current.humidity;
      const windSpeed = current.windspeedKmph;
      const desc = current.weatherDesc[0].value;
      const area = data.nearest_area[0].areaName[0].value;
      const embed = new EmbedBuilder().setColor('#3498DB').setTitle(i18n.get(lang, "weather.weather_655", {
        param0: area
      })).addFields({
        name: i18n.get(lang, "weather.weather_656"),
        value: i18n.get(lang, "weather.weather_657", {
          param0: temp,
          param1: feelsLike
        }),
        inline: true
      }, {
        name: i18n.get(lang, "weather.weather_658"),
        value: `${humidity}%`,
        inline: true
      }, {
        name: i18n.get(lang, "weather.weather_659"),
        value: `${windSpeed} km/h`,
        inline: true
      }, {
        name: i18n.get(lang, "weather.weather_660"),
        value: desc,
        inline: true
      }).setFooter({
        text: i18n.get(lang, "weather.weather_661")
      });
      return isSlash ? interaction.editReply({
        embeds: [embed]
      }) : interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      const errMsg = i18n.get(lang, "weather.weather_662", {
        param0: location
      });
      return isSlash ? interaction.editReply(errMsg) : interaction.reply(errMsg);
    }
  }
};