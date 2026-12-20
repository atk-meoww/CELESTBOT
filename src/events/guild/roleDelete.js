'use strict';
const { AuditLogEvent } = require('discord.js');
const { checkAntiNuke } = require('../../utils/antiNuke');

module.exports = {
  name: 'roleDelete',
  async execute(client, role) {
    if (client.user.id !== process.env.CLIENT_ID_11) return;
    if (!role.guild) return;

    try {
      const auditLogs = await role.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.RoleDelete,
      });
      
      const logEntry = auditLogs.entries.first();
      if (!logEntry) return;
      
      const { executor } = logEntry;
      if (executor) {
        await checkAntiNuke(client, role.guild, executor, 'role');
      }
    } catch (err) {
      console.error('[roleDelete] Lỗi:', err);
    }
  }
};
