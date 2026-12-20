'use strict';

module.exports = {
  name: 'inviteCreate',
  execute(client, invite) {
    if (!client.inviteCache) return;
    const guildCache = client.inviteCache.get(invite.guild.id);
    if (guildCache) {
      guildCache.set(invite.code, invite.uses);
    } else {
      const newCache = new Map();
      newCache.set(invite.code, invite.uses);
      client.inviteCache.set(invite.guild.id, newCache);
    }
  }
};
