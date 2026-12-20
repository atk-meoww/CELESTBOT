'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'nuke',
  description: '!nuke — Xóa và tạo lại kênh hiện tại',
  category: 'Moderation',
  cooldown: 30,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ManageChannels'))
      return message.reply('❌ Bạn cần quyền **Manage Channels**!');

    const confirmBtn = new ButtonBuilder().setCustomId(`nuke_confirm_${message.channel.id}`).setLabel('💥 Xác nhận Nuke').setStyle(ButtonStyle.Danger);
    const cancelBtn  = new ButtonBuilder().setCustomId('nuke_cancel_prefix').setLabel('❌ Hủy').setStyle(ButtonStyle.Secondary);
    const row = new ActionRowBuilder().addComponents(confirmBtn, cancelBtn);

    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã nuke kênh này\n\nBởi: ${message.author}`);

    const reply = await message.reply({ embeds: [embed], components: [row] });

    const collector = message.channel.createMessageComponentCollector({
      filter: i => i.customId === 'nuke_cancel_prefix' && i.user.id === message.author.id,
      time: 30000, max: 1
    });
    collector.on('collect', async i => {
      await i.update({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('✅ Nuke đã bị hủy.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })], components: [] });
    });
    collector.on('end', (col, reason) => {
      if (reason === 'time' && reply.editable) reply.edit({ components: [] }).catch(() => {});
    });
  }
};
