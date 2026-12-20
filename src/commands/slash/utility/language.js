const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  GuildConfig,
  Profile
} = require('../../../models');
const i18n = require('../../../utils/i18n');
module.exports = {
  data: new SlashCommandBuilder().setName('language').setDescription('Change the language of the bot / Thay đổi ngôn ngữ của bot').addSubcommand(subcommand => subcommand.setName('server').setDescription('Set the default language for the server (Admin only)').addStringOption(option => option.setName('lang').setDescription('Select the language').setRequired(true).addChoices({
    name: 'Tiếng Việt',
    value: 'vi'
  }, {
    name: 'English',
    value: 'en'
  }, {
    name: '日本語',
    value: 'ja'
  }))).addSubcommand(subcommand => subcommand.setName('user').setDescription('Set your own preferred language').addStringOption(option => option.setName('lang').setDescription('Select the language').setRequired(true).addChoices({
    name: 'Tiếng Việt',
    value: 'vi'
  }, {
    name: 'English',
    value: 'en'
  }, {
    name: '日本語',
    value: 'ja'
  }, {
    name: 'Default (Server)',
    value: 'default'
  }))),
  async execute(interaction) {
    const sysLang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const subcommand = interaction.options.getSubcommand();
    const lang = interaction.options.getString('lang');
    if (subcommand === 'server') {
      if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        const userProfile = await Profile.findOne({
          where: {
            userId: interaction.user.id,
            guildId: interaction.guild.id
          }
        });
        const guildConfig = await GuildConfig.findOne({
          where: {
            guildId: interaction.guild.id
          }
        });
        const currentLang = userProfile?.language && userProfile.language !== 'default' ? userProfile.language : guildConfig?.language || 'vi';
        return interaction.reply({
          content: i18n.get(currentLang, 'errors.noPermission'),
          ephemeral: true
        });
      }
      const [guildConfig] = await GuildConfig.findOrCreate({
        where: {
          guildId: interaction.guild.id
        }
      });
      guildConfig.language = lang;
      await guildConfig.save();
      return interaction.reply({
        content: i18n.get(sysLang, 'utility.languageSet'),
        ephemeral: true
      });
    }
    if (subcommand === 'user') {
      const [profile] = await Profile.findOrCreate({
        where: {
          userId: interaction.user.id,
          guildId: interaction.guild.id
        }
      });
      profile.language = lang === 'default' ? null : lang;
      await profile.save();
      const guildConfig = await GuildConfig.findOne({
        where: {
          guildId: interaction.guild.id
        }
      });
      const finalLang = lang === 'default' ? guildConfig?.language || 'vi' : lang;
      return interaction.reply({
        content: i18n.get(finalLang, 'utility.languageSet'),
        ephemeral: true
      });
    }
  }
};