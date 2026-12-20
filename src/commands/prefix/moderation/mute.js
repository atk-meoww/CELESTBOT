'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, formatDuration, resolveTargetAndArgs } = require('../../../handlers/utils');
const { parseDuration } = require('../../../utils/parseDuration');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'mute',
  aliases: ['timeout', 'to'],
  description: '!mute <@user|UID> [thời gian: 10m] [lý do]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    const { target, argsOffset } = await resolveTargetAndArgs(message, args);
    if (!target) return message.reply('❌ Cú pháp: `!mute <@user|UID>` hoặc Reply tin nhắn của người cần xử lý!');
    if (!target.moderatable) return message.reply('❌ Bot không thể mute user này!');

    let durationStr = '10m', reasonStart = argsOffset;
    if (args[argsOffset] && /^\d+[smhdw]$/i.test(args[argsOffset])) { durationStr = args[argsOffset]; reasonStart = argsOffset + 1; }
    const reason = args.slice(reasonStart).join(' ') || 'Không có lý do';

    let durationMs;
    try { durationMs = parseDuration(durationStr); } catch { durationMs = 10 * 60 * 1000; }
    const MAX = 28 * 24 * 60 * 60 * 1000;
    if (durationMs > MAX) durationMs = MAX;

    try {
      await target.user.send({
        embeds: [new EmbedBuilder()
          .setColor('#F1C40F')
          .setTitle(`Bạn đã bị mute tại ${message.guild.name}`)
          .setDescription(`Thời gian: ${formatDuration(durationMs)}\nLý do: ${reason}\nBởi: ${message.author.username}`)
        ]
      });
    } catch {}
    await target.timeout(durationMs, `${message.author.tag}: ${reason}`);
    
    await ModLog.create({
      guildId: message.guild.id, userId: target.id, moderatorId: message.author.id,
      action: 'TEMPMUTE', reason, duration: durationMs,
      expiresAt: new Date(Date.now() + durationMs), active: true
    });

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã mute ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
