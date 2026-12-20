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
  name: 'addcoin',
  description: 'addcoin.addcoin_1817',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('addcoin').setDescription('👑 [STAFF] Cộng coin thủ công cho người chơi').addUserOption(o => o.setName('user').setDescription('Chọn người chơi').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Số lượng coin cần cộng').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.UseApplicationCommands),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isOwner = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
    if (!isOwner && !isMod(interaction.user.id)) {
      return interaction.reply({
        content: i18n.get(lang, "addcoin.addcoin_1821"),
        flags: 64
      });
    }
    const targetUser = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    if (amount <= 0) return interaction.reply({
      content: i18n.get(lang, "addcoin.addcoin_1822"),
      flags: 64
    });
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
    data.balance = Number(data.balance) + amount;
    await data.save();
    const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "addcoin.addcoin_1823")).setDescription(i18n.get(lang, "addcoin.addcoin_1824", {
      param0: amount.toLocaleString(),
      param1: targetUser.id
    })).setFooter({
      text: i18n.get(lang, "addcoin.addcoin_1825")
    }).setTimestamp();
    await interaction.reply({
      embeds: [embed]
    });
  }
};