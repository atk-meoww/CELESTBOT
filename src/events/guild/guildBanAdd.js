'use strict';
const { AuditLogEvent } = require('discord.js');
const { checkAntiNuke } = require('../../utils/antiNuke');

module.exports = {
  name: 'guildBanAdd',
  async execute(client, ban) {
    if (client.user.id !== process.env.CLIENT_ID_11) return;
    if (!ban.guild) return;

    try {
      const auditLogs = await ban.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.MemberBanAdd,
      });
      
      const logEntry = auditLogs.entries.first();
      if (!logEntry) return;
      
      const { executor } = logEntry;
      if (executor) {
        await checkAntiNuke(client, ban.guild, executor, 'thành viên');
      }
    } catch (err) {
      console.error('[guildBanAdd] Lỗi:', err);
    }
  }
};
