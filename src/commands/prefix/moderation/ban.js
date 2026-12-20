'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, formatDuration, resolveTargetAndArgs } = require('../../../handlers/utils');
const { parseDuration } = require('../../../utils/parseDuration');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'ban',
  aliases: ['banuser'],
  description: '!ban <@user|UID> [thời gian: 7d] [lý do]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('BanMembers'))
      return message.reply('❌ Bạn cần quyền **Ban Members**!');
    const { target, argsOffset } = await resolveTargetAndArgs(message, args);
    if (!target) return message.reply('❌ Cú pháp: `!ban <@user|UID>` hoặc Reply tin nhắn của người cần xử lý!');
    if (!target.bannable) return message.reply('❌ Bot không thể ban user này!');

    let durationStr = null, reasonStart = argsOffset;
    if (args[argsOffset] && /^\d+[smhdw]$/i.test(args[argsOffset])) { durationStr = args[argsOffset]; reasonStart = argsOffset + 1; }
    const reason = args.slice(reasonStart).join(' ') || 'Không có lý do';

    let durationMs = null;
    if (durationStr) { try { durationMs = parseDuration(durationStr); } catch {} }

    try { await target.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle(`🔨 Bạn bị ban khỏi ${message.guild.name}`).addFields({ name: '📝 Lý do', value: reason }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] }); } catch {}

    await target.ban({ reason: `${message.author.tag}: ${reason}`, deleteMessageSeconds: 604800 });

    const action = durationMs ? 'TEMPBAN' : 'BAN';
    const expiresAt = durationMs ? new Date(Date.now() + durationMs) : null;
    await ModLog.create({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, action, reason, duration: durationMs, expiresAt, active: true });

    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã ban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
