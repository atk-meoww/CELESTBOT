'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  sendLog
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
const GuildConfig = require('../../../models/GuildConfig');
module.exports = {
  name: 'unlockdown',
  aliases: ['unlock'],
  description: 'unlockdown.unlockdown_1579',
  category: 'Moderation',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('unlockdown').setDescription('Mở khóa các kênh đã bị lockdown').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const gc = await GuildConfig.findOne({
      where: {
        guildId: guild.id
      }
    });
    const lockedChannels = gc?.lockdownChannels || [];
    if (!lockedChannels.length) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "unlockdown.unlockdown_1581")).setFooter({
          text: i18n.get(lang, "unlockdown.unlockdown_1582")
        })]
      });
    }
    if (isSlash) await interactionOrMessage.deferReply();
    let unlockedCount = 0;
    for (const chId of lockedChannels) {
      const ch = guild.channels.cache.get(chId);
      if (ch) {
        try {
          await ch.permissionOverwrites.edit(guild.id, {
            SendMessages: null
          });
          unlockedCount++;
        } catch {}
      }
    }
    if (gc) await gc.update({
      lockdownChannels: []
    });
    await ModLog.create({
      guildId: guild.id,
      userId: actor.id,
      moderatorId: actor.id,
      action: 'UNLOCKDOWN',
      reason: 'Unlockdown'
    });
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã unlockdown kênh này\n\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.editReply({
      embeds: [embed]
    }) : await interactionOrMessage.reply({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};