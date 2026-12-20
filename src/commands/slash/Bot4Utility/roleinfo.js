'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'roleinfo',
  category: 'Bot4Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('roleinfo').setDescription('Xem thông tin của một role').addRoleOption(option => option.setName('role').setDescription('Role cần xem').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    const role = isSlash ? interaction.options.getRole('role') : interaction.mentions.roles.first() || interaction.guild.roles.cache.get(args[0]);
    if (!role) {
      return interaction.reply({
        content: i18n.get(lang, "roleinfo.roleinfo_625"),
        flags: 64
      });
    }
    const embed = new EmbedBuilder().setColor(role.hexColor !== '#000000' ? role.hexColor : '#7B2FBE').setTitle(i18n.get(lang, "roleinfo.roleinfo_626", {
      param0: role.name
    })).addFields({
      name: 'ID',
      value: role.id,
      inline: true
    }, {
      name: i18n.get(lang, "roleinfo.roleinfo_627"),
      value: role.hexColor,
      inline: true
    }, {
      name: i18n.get(lang, "roleinfo.roleinfo_628"),
      value: i18n.get(lang, "roleinfo.roleinfo_629", {
        param0: role.members.size
      }),
      inline: true
    }, {
      name: i18n.get(lang, "roleinfo.roleinfo_630"),
      value: role.hoist ? i18n.get(lang, "roleinfo.roleinfo_631") : i18n.get(lang, "roleinfo.roleinfo_632"),
      inline: true
    }, {
      name: i18n.get(lang, "roleinfo.roleinfo_633"),
      value: role.mentionable ? i18n.get(lang, "roleinfo.roleinfo_634") : i18n.get(lang, "roleinfo.roleinfo_635"),
      inline: true
    }, {
      name: i18n.get(lang, "roleinfo.roleinfo_636"),
      value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`,
      inline: true
    }).setFooter({
      text: i18n.get(lang, "roleinfo.roleinfo_637")
    });
    return isSlash ? interaction.reply({
      embeds: [embed]
    }) : interaction.reply({
      embeds: [embed]
    });
  }
};