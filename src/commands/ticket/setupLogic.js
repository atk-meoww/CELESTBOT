const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const path = require('path');
const fs = require('fs');

const categoriesPath = path.join(__dirname, '..', '..', '..', 'config', 'categories.json');
let categories = [];
try {
  const rawData = fs.readFileSync(categoriesPath);
  categories = JSON.parse(rawData);
} catch (error) {
  console.error('Error loading categories:', error);
  categories = [{ value: 'support', label: 'Hỗ Trợ', emoji: '🎫', description: 'Hỗ trợ chung', categoryId: null }];
}

/**
 * Handles the ticket setup command logic
 * @param {import('discord.js').CommandInteraction | import('discord.js').Message} interactionOrMessage
 * @param {import('discord.js').Client} client
 * @param {string[]} [args] - Only for prefix command
 */
async function runSetup(interactionOrMessage, client, args) {

  let member;
  if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {

    member = await interactionOrMessage.guild.members.fetch(interactionOrMessage.user.id);
    if (!member.permissions.has('Administrator')) {
      return interactionOrMessage.reply({
        content: '❌ You need administrator permission to use this command.',
        flags: 64
      });
    }
  } else {

    member = await interactionOrMessage.guild.members.fetch(interactionOrMessage.author.id);
    if (!member.permissions.has('Administrator')) {
      return interactionOrMessage.reply({
        content: '❌ You need administrator permission to use this command.',
        flags: 64
      });
    }
  }

  const embed = new EmbedBuilder()
    .setTitle('Ticket Support')
    .setDescription('Please select a category below to open a ticket.')
    .setColor('#0099ff')
    .setTimestamp();

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('ticket_panel_select')
    .setPlaceholder('Select a category')
    .addOptions(
      categories.map(cat => ({
        label: cat.label,
        value: cat.value,
        description: cat.description,
        emoji: cat.emoji
      }))
    );

  const row = new ActionRowBuilder().addComponents(selectMenu);

  let message;
  if (interactionOrMessage.isCommand && interactionOrMessage.isCommand()) {
    message = await interactionOrMessage.reply({
      embeds: [embed],
      components: [row],
      fetchReply: true
    });
  } else {
    message = await interactionOrMessage.channel.send({
      embeds: [embed],
      components: [row]
    });
  }

  console.log(`Ticket panel sent in ${interactionOrMessage.guild.name} by ${member.user.tag}`);
}

module.exports = { runSetup };