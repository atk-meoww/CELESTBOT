'use strict';
const { AuditLogEvent } = require('discord.js');
const { checkAntiNuke } = require('../../utils/antiNuke');

module.exports = {
  name: 'channelDelete',
  async execute(client, channel) {

    if (client.user.id !== process.env.CLIENT_ID_11) return;
    if (!channel.guild) return;

    try {
      const auditLogs = await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.ChannelDelete,
      });
      
      const logEntry = auditLogs.entries.first();
      if (!logEntry) return;
      
      const { executor } = logEntry;
      if (executor) {
        await checkAntiNuke(client, channel.guild, executor, 'channel');
      }
    } catch (err) {
      const msg = (err?.message || err?.code || '').toString();
      const isNetworkErr = ['CONNECT_TIMEOUT','ECONNRESET','ETIMEDOUT','ENOTFOUND','ECONNABORTED','EPIPE','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET'].some(k => msg.includes(k));
      if (!isNetworkErr) {
        console.error('[channelDelete] Lỗi:', err);
      }
    }
  }
};
