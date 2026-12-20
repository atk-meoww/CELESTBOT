const Ticket = require('../../models/Ticket');
const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { addUserToTicket, removeUserFromTicket } = require('../../utils/ticketManager');
const { resolveUser } = require('../../utils/resolveUser');

/**
 * Handles the ticket add user command logic
 * @param {import('discord.js').CommandInteraction | import('discord.js').Message} interactionOrMessage
 * @param {import('discord.js').Client} client
 * @param {string[]} [args] - Only for prefix command
 */
async function runAdd(interactionOrMessage, client, args) {
  let member, userId, guildId, channelId, targetInput;
  if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {

    member = interactionOrMessage.member;
    userId = interactionOrMessage.user.id;
    guildId = interactionOrMessage.guildId;
    channelId = interactionOrMessage.channelId;
    targetInput = interactionOrMessage.options.getUser('user').id;
  } else {

    member = await interactionOrMessage.guild.members.fetch(interactionOrMessage.author.id);
    userId = interactionOrMessage.author.id;
    guildId = interactionOrMessage.guildId;
    channelId = interactionOrMessage.channelId;
    targetInput = args[0];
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

  const isCreator = ticket.userId === userId;
  const isAdmin = member.permissions.has(PermissionFlagsBits.Administrator);
  if (!isCreator && !isAdmin) {
    const errorMsg = 'You do not have permission to add users to this ticket!';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }

  let targetUser;
  try {
    targetUser = await resolveUser(interactionOrMessage.guild, targetInput);
  } catch (error) {
    const errorMsg = 'Unable to resolve the user. Please provide a valid user mention or ID.';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }

  if (!targetUser) {
    const errorMsg = 'User not found in this server!';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }

  try {
    await addUserToTicket(interactionOrMessage.channel, targetUser);
    const successMsg = `Successfully added ${targetUser} to the ticket!`;
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: successMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: successMsg });
    }
  } catch (error) {
    console.error('Error adding user to ticket:', error);
    const errorMsg = 'An error occurred while adding the user to the ticket.';
    if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
      return interactionOrMessage.reply({ content: errorMsg, flags: 64 });
    } else {
      return interactionOrMessage.reply({ content: errorMsg });
    }
  }
}

module.exports = { runAdd };