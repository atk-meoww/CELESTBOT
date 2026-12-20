'use strict';

function checkRaid(client, member, config) {
  const guildId  = member.guild.id;
  const window   = config.antiRaid?.window    || 10000;
  const threshold= config.antiRaid?.threshold || 10;

  if (!client.raidTracker.has(guildId)) {
    client.raidTracker.set(guildId, { joins: [], alertSent: false });
  }
  const tracker = client.raidTracker.get(guildId);
  const now = Date.now();

  tracker.joins = tracker.joins.filter(t => now - t < window);
  tracker.joins.push(now);

  if (tracker.joins.length >= threshold) {

    tracker.joins = [];
    return true;
  }
  return false;
}

module.exports = { checkRaid };
