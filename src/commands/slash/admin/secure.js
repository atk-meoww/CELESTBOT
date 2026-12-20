'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
const AutomodConfig = require('../../../models/AutomodConfig');
module.exports = {
  name: 'secure',
  description: 'secure.secure_181',
  category: 'Admin',
  data: new SlashCommandBuilder().setName('secure').setDescription('Bật/tắt nhanh các tính năng bảo mật (Anti-Raid, Anti-Spam)').addBooleanOption(opt => opt.setName('raid').setDescription('Bật/tắt Anti-Raid').setRequired(false)).addBooleanOption(opt => opt.setName('spam').setDescription('Bật/tắt Anti-Spam').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    if (!isAdmin(interaction.user.id)) {
      return interaction.reply({
        content: i18n.get(lang, "secure.secure_185"),
        flags: 64
      });
    }
    await interaction.deferReply();
    const raidOption = interaction.options.getBoolean('raid');
    const spamOption = interaction.options.getBoolean('spam');
    let config = await AutomodConfig.findOne({
      where: {
        guildId: interaction.guild.id
      }
    });
    if (!config) {
      config = await AutomodConfig.create({
        guildId: interaction.guild.id
      });
    }
    let antiRaid = {
      ...config.antiRaid
    };
    let antiSpam = {
      ...config.antiSpam
    };
    let updated = false;
    if (raidOption !== null) {
      antiRaid.enabled = raidOption;
      config.antiRaid = antiRaid;
      updated = true;
    }
    if (spamOption !== null) {
      antiSpam.enabled = spamOption;
      config.antiSpam = antiSpam;
      updated = true;
    }
    if (updated) {
      await config.save();
    }
    const embed = new EmbedBuilder().setColor('#22c55e').setTitle(i18n.get(lang, "secure.secure_186")).addFields({
      name: 'Anti-Raid',
      value: config.antiRaid.enabled ? i18n.get(lang, "secure.secure_187") : i18n.get(lang, "secure.secure_188"),
      inline: true
    }, {
      name: 'Anti-Spam',
      value: config.antiSpam.enabled ? i18n.get(lang, "secure.secure_189") : i18n.get(lang, "secure.secure_190"),
      inline: true
    }).setFooter({
      text: i18n.get(lang, "secure.secure_191")
    }).setTimestamp();
    return interaction.editReply({
      embeds: [embed]
    });
  },
  async run(client, message, args) {
    if (!isAdmin(message.author.id)) {
      return message.reply(i18n.get(lang, "secure.secure_192"));
    }
    let raidOption = null;
    let spamOption = null;
    if (args.length > 0) {
      const type = args[0].toLowerCase();
      const state = args[1] ? args[1].toLowerCase() : null;
      const isEnable = state === 'on' || state === 'true' || state === '1';
      const isDisable = state === 'off' || state === 'false' || state === '0';
      if (type === 'raid' && (isEnable || isDisable)) raidOption = isEnable;else if (type === 'spam' && (isEnable || isDisable)) spamOption = isEnable;
    }
    let config = await AutomodConfig.findOne({
      where: {
        guildId: message.guild.id
      }
    });
    if (!config) {
      config = await AutomodConfig.create({
        guildId: message.guild.id
      });
    }
    let antiRaid = {
      ...config.antiRaid
    };
    let antiSpam = {
      ...config.antiSpam
    };
    let updated = false;
    if (raidOption !== null) {
      antiRaid.enabled = raidOption;
      config.antiRaid = antiRaid;
      updated = true;
    }
    if (spamOption !== null) {
      antiSpam.enabled = spamOption;
      config.antiSpam = antiSpam;
      updated = true;
    }
    if (updated) {
      await config.save();
    }
    const embed = new EmbedBuilder().setColor('#22c55e').setTitle(i18n.get(lang, "secure.secure_193")).addFields({
      name: 'Anti-Raid',
      value: config.antiRaid.enabled ? i18n.get(lang, "secure.secure_194") : i18n.get(lang, "secure.secure_195"),
      inline: true
    }, {
      name: 'Anti-Spam',
      value: config.antiSpam.enabled ? i18n.get(lang, "secure.secure_196") : i18n.get(lang, "secure.secure_197"),
      inline: true
    }).setFooter({
      text: i18n.get(lang, "secure.secure_198")
    }).setTimestamp();
    return message.reply({
      embeds: [embed]
    });
  }
};