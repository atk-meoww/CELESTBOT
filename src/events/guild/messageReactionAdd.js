'use strict';
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'messageReactionAdd',
  async execute(client, reaction, user) {
    if (user.bot) return;
    if (!reaction.message.guild) return;

    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch (error) {
        console.error('Lỗi khi fetch reaction:', error);
        return;
      }
    }

    try {
      const Bully = require('../../models/Bully');
      const isBullied = await Bully.findOne({ where: { guildId: reaction.message.guild.id, userId: user.id } });
      if (isBullied) {
        await reaction.users.remove(user.id);
        return;
      }
    } catch (e) {}

    try {
      const gc = await GuildConfig.findOne({ where: { guildId: reaction.message.guild.id } });
      if (!gc?.reactionRoles?.length) return;
      const emoji = reaction.emoji.id ? `<:${reaction.emoji.name}:${reaction.emoji.id}>` : reaction.emoji.name;
      const mapping = gc.reactionRoles.find(r => r.messageId === reaction.message.id && r.emoji === emoji);
      if (!mapping) return;
      const guild = reaction.message.guild;
      const member = await guild.members.fetch(user.id).catch(() => null);
      if (!member) return;
      const role = guild.roles.cache.get(mapping.roleId);
      if (role) await member.roles.add(role).catch(() => {});
    } catch {}
  }
};
