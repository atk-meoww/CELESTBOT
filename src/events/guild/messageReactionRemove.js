'use strict';
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'messageReactionRemove',
  async execute(client, reaction, user) {
    if (user.bot) return;
    try {
      if (reaction.partial) await reaction.fetch().catch(() => null);
      if (!reaction.message.guild) return;
      const gc = await GuildConfig.findOne({ where: { guildId: reaction.message.guild.id } });
      if (!gc?.reactionRoles?.length) return;
      const emoji = reaction.emoji.id ? `<:${reaction.emoji.name}:${reaction.emoji.id}>` : reaction.emoji.name;
      const mapping = gc.reactionRoles.find(r => r.messageId === reaction.message.id && r.emoji === emoji);
      if (!mapping) return;
      const guild = reaction.message.guild;
      const member = await guild.members.fetch(user.id).catch(() => null);
      if (!member) return;
      const role = guild.roles.cache.get(mapping.roleId);
      if (role) await member.roles.remove(role).catch(() => {});
    } catch {}
  }
};
