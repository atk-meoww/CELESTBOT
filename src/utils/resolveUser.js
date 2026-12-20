const { GuildMember } = require('discord.js');

/**
 * Resolves a user from a guild by either a mention or a raw user ID.
 * @param {import('discord.js').Guild} guild - The guild to search in.
 * @param {string} input - The mention or raw user ID.
 * @returns {Promise<GuildMember|null>} The resolved member or null if not found.
 */
async function resolveUser(guild, input) {

  const match = input.match(/^<@!?(\d+)>$/);
  const userId = match ? match[1] : input;

  if (!/^\d+$/.test(userId)) {
    return null;
  }

  try {
    return await guild.members.fetch(userId);
  } catch (err) {
    return null;
  }
}

module.exports = { resolveUser };