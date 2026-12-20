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
  name: 'lockdown',
  aliases: ['lock'],
  description: 'lockdown.lockdown_1423',
  category: 'Moderation',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('lockdown').setDescription('Khóa toàn bộ kênh text (emergency)').addStringOption(o => o.setName('reason').setDescription('Lý do lockdown')).setDefaultMemberPermissions(PermissionFlagsBits.Administrator).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const reason = isSlash ? interactionOrMessage.options.getString('reason') || i18n.get(lang, "lockdown.lockdown_1426") : args.join(' ') || i18n.get(lang, "lockdown.lockdown_1427");
    if (isSlash) await interactionOrMessage.deferReply();else await interactionOrMessage.reply(i18n.get(lang, "lockdown.lockdown_1428"));
    const textChannels = guild.channels.cache.filter(c => c.type === 0 && c.permissionsFor(guild.id)?.has(PermissionFlagsBits.SendMessages) !== false);
    const lockedChannels = [];
    for (const [, ch] of textChannels) {
      try {
        const perms = ch.permissionOverwrites.cache.get(guild.id);
        if (!perms?.deny?.has(PermissionFlagsBits.SendMessages)) {
          await ch.permissionOverwrites.edit(guild.id, {
            SendMessages: false
          });
          lockedChannels.push(ch.id);
        }
      } catch {}
    }
    const [gc] = await GuildConfig.findOrCreate({
      where: {
        guildId: guild.id
      }
    });
    const currentLocked = gc.lockdownChannels || [];
    gc.lockdownChannels = [...new Set([...currentLocked, ...lockedChannels])];
    await gc.save();
    await ModLog.create({
      guildId: guild.id,
      userId: actor.id,
      moderatorId: actor.id,
      action: 'LOCKDOWN',
      reason
    });
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã lockdown kênh này\n\nBởi: ${actor}`);
    isSlash ? await interactionOrMessage.editReply({
      embeds: [embed]
    }) : await interactionOrMessage.channel.send({
      embeds: [embed]
    });
    await sendLog(client, embed);
  }
};