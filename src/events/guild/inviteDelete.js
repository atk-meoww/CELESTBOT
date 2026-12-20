'use strict';

module.exports = {
  name: 'inviteDelete',
  execute(client, invite) {
    if (!client.inviteCache) return;
    const guildCache = client.inviteCache.get(invite.guild.id);
    if (guildCache) {
      guildCache.delete(invite.code);
    }
  }
};
