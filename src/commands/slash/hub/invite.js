'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
module.exports = {
  name: 'invite',
  description: 'invite.invite_1175',
  category: 'Hub',
  data: new SlashCommandBuilder().setName('invite').setDescription('Lấy link mời tất cả 15 Bot trong hệ sinh thái Khánh Linh'),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const embed = new EmbedBuilder().setTitle(i18n.get(lang, "invite.invite_1177")).setDescription(i18n.get(lang, "invite.invite_1178")).setColor('#00E5FF').setThumbnail(interaction.client.user.displayAvatarURL()).setFooter({
      text: i18n.get(lang, "invite.invite_1179"),
      iconURL: interaction.client.user.displayAvatarURL()
    });
    const getInvite = clientId => {
      if (!clientId) return 'https://discord.com/';
      return `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;
    };
    const row1 = new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel(i18n.get(lang, "invite.invite_1180")).setURL(getInvite(process.env.CLIENT_ID)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel(i18n.get(lang, "invite.invite_1181")).setURL(getInvite(process.env.CLIENT_ID_2)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel('Bot 3 (Minecraft)').setURL(getInvite(process.env.CLIENT_ID_3)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel(i18n.get(lang, "invite.invite_1182")).setURL(getInvite(process.env.CLIENT_ID_4)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel(i18n.get(lang, "invite.invite_1183")).setURL(getInvite(process.env.CLIENT_ID_5)).setStyle(ButtonStyle.Link));
    const row2 = new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel(i18n.get(lang, "invite.invite_1184")).setURL(getInvite(process.env.CLIENT_ID_6)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel('Bot 7 (AI & Shop)').setURL(getInvite(process.env.CLIENT_ID_7)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel('Bot 8 (Panel)').setURL(getInvite(process.env.CLIENT_ID_8)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel('Bot 9 (Hub)').setURL(getInvite(process.env.CLIENT_ID_9)).setStyle(ButtonStyle.Link), new ButtonBuilder().setLabel('Bot 10 (Logger)').setURL(getInvite(process.env.CLIENT_ID_10)).setStyle(ButtonStyle.Link));
    const row3 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('Bot 11 (Security)').setURL(getInvite(process.env.CLIENT_ID_11)).setStyle(ButtonStyle.Link),
      new ButtonBuilder().setLabel('Bot 12 (Minigames)').setURL(getInvite(process.env.CLIENT_ID_12)).setStyle(ButtonStyle.Link),
      new ButtonBuilder().setLabel('Bot 13 (Ticket)').setURL(getInvite(process.env.CLIENT_ID_13)).setStyle(ButtonStyle.Link),
      new ButtonBuilder().setLabel('Bot 14 (Community)').setURL(getInvite(process.env.CLIENT_ID_14)).setStyle(ButtonStyle.Link),
      new ButtonBuilder().setLabel('Bot 15 (Radar)').setURL(getInvite(process.env.CLIENT_ID_15)).setStyle(ButtonStyle.Link)
    );
    await interaction.reply({
      embeds: [embed],
      components: [row1, row2, row3]
    });
  }
};