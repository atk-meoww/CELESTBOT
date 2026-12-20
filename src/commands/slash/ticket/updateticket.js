'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const Ticket = require('../../../models/Ticket');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'updateticket',
  description: 'updateticket.updateticket_2065',
  category: 'Ticket',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('updateticket').setDescription('Cập nhật tiến độ ticket').addSubcommand(sub => sub.setName('status').setDescription('Thay đổi trạng thái ticket').addStringOption(o => o.setName('state').setDescription('Chọn trạng thái mới').setRequired(true).addChoices({
    name: 'updateticket.updateticket_2069',
    value: 'pending'
  }, {
    name: 'updateticket.updateticket_2070',
    value: 'resolved'
  }, {
    name: 'updateticket.updateticket_2071',
    value: 'open'
  }))).addSubcommand(sub => sub.setName('rename').setDescription('Đổi tên kênh ticket').addStringOption(o => o.setName('new_name').setDescription('Tên kênh mới').setRequired(true))).addSubcommand(sub => sub.setName('notify').setDescription('Gửi thông báo tiến độ cho người tạo ticket').addStringOption(o => o.setName('message').setDescription('Nội dung thông báo').setRequired(true))),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    if (!interaction.isChatInputCommand?.()) return;
    const isSupport = interaction.member.roles.cache.has(process.env.TICKET_HELPER_ROLE_ID) || interaction.member.roles.cache.has(process.env.TICKET_ADMIN_ROLE_ID) || isAdmin(interaction.user.id);
    if (!isSupport) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "updateticket.updateticket_2076"))],
        flags: 64
      });
    }
    const ticketDoc = await Ticket.findOne({
      where: {
        channelId: interaction.channel.id
      }
    });
    if (!ticketDoc) {
      return interaction.reply({
        content: i18n.get(lang, "updateticket.updateticket_2077"),
        flags: 64
      });
    }
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();
    if (sub === 'status') {
      const newState = interaction.options.getString('state');
      let prefix = 'ticket-';
      if (newState === 'pending') prefix = 'pending-';
      if (newState === 'resolved') prefix = 'resolved-';
      const currentName = interaction.channel.name;
      const parts = currentName.split('-');
      const baseName = parts[0] === 'ticket' || parts[0] === 'pending' || parts[0] === 'resolved' ? parts.slice(1).join('-') : currentName;
      const newChannelName = `${prefix}${baseName}`.substring(0, 100);
      try {
        await interaction.channel.setName(newChannelName);
        await ticketDoc.update({
          status: newState,
          lastActivity: new Date()
        });
        const embed = new EmbedBuilder().setColor(newState === 'resolved' ? '#2ECC71' : newState === 'pending' ? '#F1C40F' : '#3498DB').setTitle(i18n.get(lang, "updateticket.updateticket_2078")).setDescription(i18n.get(lang, "updateticket.updateticket_2079", {
          param0: newState.toUpperCase()
        })).setFooter({
          text: i18n.get(lang, "updateticket.updateticket_2080", {
            param0: interaction.user.tag
          }),
          iconURL: interaction.user.displayAvatarURL()
        });
        return interaction.editReply({
          embeds: [embed]
        });
      } catch (err) {
        return interaction.editReply({
          content: i18n.get(lang, "updateticket.updateticket_2081", {
            param0: err.message
          })
        });
      }
    }
    if (sub === 'rename') {
      let newName = interaction.options.getString('new_name').toLowerCase().replace(/\s+/g, '-');
      try {
        await interaction.channel.setName(newName.substring(0, 100));
        return interaction.editReply({
          content: i18n.get(lang, "updateticket.updateticket_2082", {
            param0: newName
          })
        });
      } catch (err) {
        return interaction.editReply({
          content: i18n.get(lang, "updateticket.updateticket_2083", {
            param0: err.message
          })
        });
      }
    }
    if (sub === 'notify') {
      const msg = interaction.options.getString('message');
      const embed = new EmbedBuilder().setColor('#3498DB').setTitle(i18n.get(lang, "updateticket.updateticket_2084")).setDescription(msg).setThumbnail(interaction.guild.iconURL()).setFooter({
        text: i18n.get(lang, "updateticket.updateticket_2085", {
          param0: interaction.user.displayName
        }),
        iconURL: interaction.user.displayAvatarURL()
      }).setTimestamp();
      return interaction.editReply({
        content: `<@${ticketDoc.userId}>`,
        embeds: [embed]
      });
    }
  }
};