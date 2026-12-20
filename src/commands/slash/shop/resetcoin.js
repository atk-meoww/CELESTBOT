'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const Economy = require('../../../models/Economy');
const fs = require('fs');
const path = require('path');
function isMod(userId) {
  try {
    const staffFile = path.join(__dirname, '..', '..', '..', '..', 'config', 'stela_staff.json');
    if (!fs.existsSync(staffFile)) return false;
    const staff = JSON.parse(fs.readFileSync(staffFile, 'utf8'));
    return staff.admins.includes(userId) || staff.moderators.includes(userId);
  } catch (e) {
    return false;
  }
}
module.exports = {
  name: 'resetcoin',
  description: 'resetcoin.resetcoin_1892',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('resetcoin').setDescription('👑 [STAFF] Đưa số dư coin của người chơi về 0').addUserOption(o => o.setName('user').setDescription('Chọn người chơi').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.UseApplicationCommands),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isOwner = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
    if (!isOwner && !isMod(interaction.user.id)) {
      return interaction.reply({
        content: i18n.get(lang, "resetcoin.resetcoin_1895"),
        flags: 64
      });
    }
    const targetUser = interaction.options.getUser('user');
    const [data] = await Economy.findOrCreate({
      where: {
        userId: targetUser.id,
        guildId: interaction.guildId || 'global'
      },
      defaults: {
        balance: 0,
        bank: 0
      }
    });
    data.balance = 0;
    await data.save();
    const embed = new EmbedBuilder().setColor(0xFF3333).setTitle(i18n.get(lang, "resetcoin.resetcoin_1896")).setDescription(i18n.get(lang, "resetcoin.resetcoin_1897", {
      param0: targetUser.id
    })).setFooter({
      text: i18n.get(lang, "resetcoin.resetcoin_1898")
    }).setTimestamp();
    await interaction.reply({
      embeds: [embed]
    });
  }
};