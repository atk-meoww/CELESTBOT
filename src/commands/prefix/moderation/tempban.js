'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, formatDuration, parseDuration, resolveTargetAndArgs } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'tempban',
  description: 'Ban user có thời hạn (Chỉ Mod)',
  category: 'Moderation',
  async execute(message, args, client) {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply('❌ Bạn cần quyền **Ban Members**!');
    }
    if (!args[0] || !args[1]) {
      return message.reply('❌ Cú pháp: `!tempban <@user|UID> <thời gian: 1d> [lý do]`');
    }
    
    const target = await getMember(message.guild, args[0]);
    if (!target) return message.reply('❌ Không tìm thấy user!');
    if (!target.bannable) return message.reply('❌ Bot không thể ban user này!');

    const durationStr = args[1];
    let durationMs;
    try { 
      durationMs = parseDuration(durationStr); 
    } catch { 
      return message.reply('❌ Thời gian không hợp lệ! (VD: 10m, 1h, 1d)'); 
    }

    const reason = args.slice(2).join(' ') || 'Không có lý do';

    try {
      await target.send({ 
        embeds: [new EmbedBuilder().setColor('#ff6b6b').setTitle(`🔨 Bạn bị tempban từ ${message.guild.name}`).addFields({ name: '⏱️ Thời gian', value: formatDuration(durationMs) }, { name: '📝 Lý do', value: reason }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] 
      }); 
    } catch {}

    await message.guild.members.ban(target.id, { reason: `${message.author.tag}: ${reason}` });
    
    const expiresAt = new Date(Date.now() + durationMs);
    await ModLog.create({ 
      guildId: message.guild.id, 
      userId: target.id, 
      moderatorId: message.author.id, 
      action: 'TEMPBAN', 
      reason: reason, 
      duration: durationMs,
      expiresAt: expiresAt,
      active: true 
    });

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã tempban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
