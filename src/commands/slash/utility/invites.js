'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'invites',
  description: 'invites.invites_116',
  category: 'Utility',
  data: new SlashCommandBuilder().setName('invites').setDescription('Xem chi tiết số lượt mời của thành viên').addUserOption(opt => opt.setName('user').setDescription('Thành viên cần xem').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const target = interaction.options.getUser('user') || interaction.user;
    await interaction.deferReply();
    try {
      const InviteUser = require('../../../models/InviteUser');
      const invUser = await InviteUser.findOne({ where: { guildId: interaction.guild.id, userId: target.id } });
      
      let regular = 0, fake = 0, leaves = 0, bonus = 0;
      if (invUser) {
        regular = invUser.regular;
        fake = invUser.fake;
        leaves = invUser.leaves;
        bonus = invUser.bonus;
      }
      const total = regular + bonus - leaves;

      const embed = new EmbedBuilder().setColor('#5865F2')
        .setTitle(`Thống kê Invite của ${target.username}`)
        .setDescription(`Bạn hiện có tổng cộng **${total}** lượt mời.`)
        .addFields(
          { name: 'Thật (Regular)', value: `\`${regular}\``, inline: true },
          { name: 'Ảo (Fake)', value: `\`${fake}\``, inline: true },
          { name: 'Rời đi (Leaves)', value: `\`${leaves}\``, inline: true },
          { name: 'Cộng thêm (Bonus)', value: `\`${bonus}\``, inline: true }
        )
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: i18n.get(lang, "invites.invites_121") || 'Hệ thống Invite Tracker' })
        .setTimestamp();
      return interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      return interaction.editReply({ content: i18n.get(lang, "invites.invites_122") || 'Đã có lỗi xảy ra.' });
    }
  },
  async run(client, message, args) {
    const lang = message.lang || 'vi';
    const i18n = message.i18n || require('../../../utils/i18n');
    const target = message.mentions.users.first() || (args[0] ? client.users.cache.get(args[0]) : null) || message.author;
    try {
      const InviteUser = require('../../../models/InviteUser');
      const invUser = await InviteUser.findOne({ where: { guildId: message.guild.id, userId: target.id } });
      
      let regular = 0, fake = 0, leaves = 0, bonus = 0;
      if (invUser) {
        regular = invUser.regular;
        fake = invUser.fake;
        leaves = invUser.leaves;
        bonus = invUser.bonus;
      }
      const total = regular + bonus - leaves;

      const embed = new EmbedBuilder().setColor('#5865F2')
        .setTitle(`Thống kê Invite của ${target.username}`)
        .setDescription(`Bạn hiện có tổng cộng **${total}** lượt mời.`)
        .addFields(
          { name: 'Thật (Regular)', value: `\`${regular}\``, inline: true },
          { name: 'Ảo (Fake)', value: `\`${fake}\``, inline: true },
          { name: 'Rời đi (Leaves)', value: `\`${leaves}\``, inline: true },
          { name: 'Cộng thêm (Bonus)', value: `\`${bonus}\``, inline: true }
        )
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: i18n.get(lang, "invites.invites_125") || 'Hệ thống Invite Tracker' })
        .setTimestamp();
      return message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      return message.reply({ content: i18n.get(lang, "invites.invites_126") || 'Đã có lỗi xảy ra.' });
    }
  }
};