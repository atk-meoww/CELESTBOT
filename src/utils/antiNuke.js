const { EmbedBuilder, PermissionsBitField, AuditLogEvent } = require('discord.js');

const actionCache = new Map();

const TIME_WINDOW_MS = 10000;
const THRESHOLD = 3;

async function checkAntiNuke(client11, guild, executor, actionType) {

  if (executor.bot) return;

  if (executor.id === guild.ownerId) return;

  if (!actionCache.has(guild.id)) {
    actionCache.set(guild.id, new Map());
  }
  const guildCache = actionCache.get(guild.id);
  
  const now = Date.now();
  if (!guildCache.has(executor.id)) {
    guildCache.set(executor.id, { count: 1, timestamp: now });
    return;
  }

  const userData = guildCache.get(executor.id);

  if (now - userData.timestamp > TIME_WINDOW_MS) {
    userData.count = 1;
    userData.timestamp = now;
    return;
  }

  userData.count += 1;

  if (userData.count >= THRESHOLD) {

    try {
      const member = await guild.members.fetch(executor.id);
      if (member.bannable) {
        await member.ban({ reason: `Anti-Nuke Triggered: Mass ${actionType}` });

        guildCache.delete(executor.id);
        
        const GuildConfig = require('../models/GuildConfig');
        const config = await GuildConfig.findOne({ where: { guildId: guild.id } });
        
        const alertEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('🚨 HỆ THỐNG ANTI-NUKE KÍCH HOẠT 🚨')
          .setDescription(`**Đối tượng:** <@${executor.id}> (${executor.tag})\n**Hành động vi phạm:** Xóa ${THRESHOLD} ${actionType === 'channel' ? 'Kênh' : actionType === 'role' ? 'Role' : 'Thành viên'} liên tiếp!\n**Kết quả:** Kẻ gian đã bị BAN khỏi Server.`)
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
          .setTimestamp();
        
        if (config && config.logChannel) {
          const logChan = guild.channels.cache.get(config.logChannel);
          if (logChan) await logChan.send({ embeds: [alertEmbed] });
        } else {
          const sysChan = guild.systemChannel || guild.channels.cache.find(c => c.isTextBased() && c.permissionsFor(guild.members.me).has(PermissionsBitField.Flags.SendMessages));
          if (sysChan) await sysChan.send({ embeds: [alertEmbed] });
        }
      }
    } catch (err) {
      console.error('[AntiNuke] Lỗi khi ban kẻ phá hoại:', err);
    }
  }
}

module.exports = { checkAntiNuke };
