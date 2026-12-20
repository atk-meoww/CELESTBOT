'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField
} = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');
module.exports = {
  name: 'setup-captcha',
  category: 'Security',
  data: new SlashCommandBuilder().setName('setup-captcha').setDescription('Thiết lập hệ thống xác thực Captcha bằng hình ảnh').addRoleOption(option => option.setName('verified_role').setDescription('Role sẽ được cấp sau khi xác thực thành công').setRequired(true)).addBooleanOption(option => option.setName('disable').setDescription('Tắt hệ thống Captcha').setRequired(false)).setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator).setDMPermission(false),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    await interaction.deferReply({
      flags: 64
    });
    const role = interaction.options.getRole('verified_role');
    const disable = interaction.options.getBoolean('disable');
    const config = await GuildConfig.findOrCreate({
      where: {
        guildId: interaction.guild.id
      }
    }).then(res => res[0]);
    if (disable) {
      config.captchaEnabled = false;
      await config.save();
      return interaction.editReply({
        content: i18n.get(lang, "setup-captcha.setup-captcha_1811")
      });
    }
    config.captchaEnabled = true;
    config.captchaRoleId = role.id;
    await config.save();
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "setup-captcha.setup-captcha_1812")).setDescription(i18n.get(lang, "setup-captcha.setup-captcha_1813")).setThumbnail(interaction.guild.iconURL({
      dynamic: true
    })).setFooter({
      text: i18n.get(lang, "setup-captcha.setup-captcha_1814")
    }).setTimestamp();
    const button = new ButtonBuilder().setCustomId('verify_captcha_btn').setLabel(i18n.get(lang, "setup-captcha.setup-captcha_1815")).setEmoji('🔓').setStyle(ButtonStyle.Success);
    const row = new ActionRowBuilder().addComponents(button);
    await interaction.channel.send({
      embeds: [embed],
      components: [row]
    });
    await interaction.editReply({
      content: i18n.get(lang, "setup-captcha.setup-captcha_1816", {
        param0: role.id
      })
    });
  }
};