const Ticket = require('../../models/Ticket');
const { PermissionFlagsBits } = require('discord.js');
const { closeTicket } = require('../../utils/ticketManager');
const { resolveUser } = require('../../utils/resolveUser');

/**
 * Handles the ticket close command logic
 * @param {import('discord.js').CommandInteraction | import('discord.js').Message} interactionOrMessage
 * @param {import('discord.js').Client} client
 * @param {string[]} [args] - Only for prefix command
 */
async function runClose(interactionOrMessage, client, args) {
  let member, userId, guildId, channelId;
  if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {

    member = interactionOrMessage.member;
    userId = interactionOrMessage.user.id;
    guildId = interactionOrMessage.guildId;
    channelId = interactionOrMessage.channelId;
  } else {

    member = await interactionOrMessage.guild.members.fetch(interactionOrMessage.author.id);
    userId = interactionOrMessage.author.id;
    guildId = interactionOrMessage.guildId;
    channelId = interactionOrMessage.channelId;
  }

  const ticket = await Ticket.findOne({ where: { channelId: channelId } });
  if (!ticket) {
    const errorMsg = 'This is not a ticket channel!';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }

  const { canCloseTicket } = require('../../utils/ticketManager');
  if (!canCloseTicket(member)) {
    const errorMsg = 'Chỉ có staff mới có thể đóng ticket!';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }

  try {
    await closeTicket(interactionOrMessage.channel, interactionOrMessage.user, client);

    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      await interactionOrMessage.reply({ content: 'Ticket is being closed...', flags: 64 });
    } else {
      await interactionOrMessage.channel.send('Ticket is being closed...');
    }
  } catch (error) {
    console.error('Error closing ticket:', error);
    const errorMsg = 'An error occurred while closing the ticket.';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }
}

module.exports = { runClose };