'use strict';

function checkSpam(client, message, config) {
  const key       = `${message.guild.id}:${message.author.id}`;
  const threshold = config.antiSpam?.threshold || 5;
  const window    = config.antiSpam?.window    || 5000;

  if (!client.spamTracker.has(key)) {
    client.spamTracker.set(key, { count: 1, resetAt: Date.now() + window });
    return false;
  }

  const tracker = client.spamTracker.get(key);

  if (Date.now() > tracker.resetAt) {
    tracker.count   = 1;
    tracker.resetAt = Date.now() + window;
    return false;
  }

  tracker.count++;

  if (tracker.count >= threshold) {
    tracker.count = 0;
    return true;
  }

  return false;
}

module.exports = { checkSpam };
