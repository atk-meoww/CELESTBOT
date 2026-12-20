'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, resolveTargetAndArgs } = require('../../../handlers/utils');
const { Op } = require('sequelize');
const Warn = require('../../../models/Warn');
const GuildConfig = require('../../../models/GuildConfig');
const ModLog = require('../../../models/ModLog');
const { formatDuration } = require('../../../handlers/utils');

module.exports = {
  name: 'warn',
  description: '!warn <@user|UID> <lý do>',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    const { target, argsOffset } = await resolveTargetAndArgs(message, args);
    if (!target) return message.reply('❌ Cú pháp: `!warn <@user|UID>` hoặc Reply tin nhắn của người cần xử lý!');
    const reason = args.slice(argsOffset).join(' ');
    if (!reason) return message.reply('❌ Vui lòng nhập lý do cảnh cáo!');

    await Warn.create({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, reason });
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const warnCount = await Warn.count({ where: { guildId: message.guild.id, userId: target.id, active: true, createdAt: { [Op.gte]: thirtyDaysAgo } } });

    try { await target.send({ embeds: [new EmbedBuilder().setColor('#F9CA24').setTitle(`⚠️ Cảnh cáo trong ${message.guild.name}`).addFields({ name: '📝 Lý do', value: reason }, { name: '🔢 Tổng warn (30 ngày)', value: `${warnCount}` }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] }); } catch {}

    const gc = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
    const escalation = gc?.warnEscalation?.length ? gc.warnEscalation : [{ count: 3, action: 'mute', duration: 3600000 }, { count: 5, action: 'mute', duration: 86400000 }];
    const rule = escalation.find(r => r.count === warnCount);
    let escalationMsg = '';
    if (rule && target.moderatable) {
      if (rule.action === 'mute') { await target.timeout(rule.duration, `Auto-mute: ${warnCount} warns`).catch(() => {}); escalationMsg = `\n\n🔇 Auto-mute ${formatDuration(rule.duration)} do đạt ${warnCount} warn.`; }
      else if (rule.action === 'kick') { await target.kick(`Auto-kick: ${warnCount} warns`).catch(() => {}); escalationMsg = `\n\n👢 Auto-kick do đạt ${warnCount} warn.`; }
    }

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã cảnh cáo ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
