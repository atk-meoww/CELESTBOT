'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  sendLog
} = require('../../../handlers/utils');
module.exports = {
  name: 'unlock',
  data: new SlashCommandBuilder().setName('unlock').setDescription('Mở khóa kênh hiện tại').addChannelOption(option => option.setName('channel').setDescription('Kênh cần mở khóa (mặc định kênh hiện tại)').setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    try {
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        [PermissionFlagsBits.SendMessages]: null
      });
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã unlock kênh này\n\nBởi: ${message.author}`);
      await interaction.reply({
        embeds: [embed]
      });
      await sendLog(client, embed);
    } catch (err) {
      console.error(err);
      return interaction.reply({
        content: i18n.get(lang, "unlock.unlock_1578"),
        flags: 64
      });
    }
  }
};