'use strict';

const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const TicketRating = require('../../../models/TicketRating');
const { isAdmin } = require('../../../handlers/utils');

module.exports = {
  name: 'ticketstats',
  description: 'Xem thống kê đánh giá Ticket',
  category: 'Ticket',
  data: new SlashCommandBuilder()
    .setName('ticketstats')
    .setDescription('Xem thống kê điểm đánh giá (sao) của các Ticket')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    
    if (!isAdmin(interaction)) {
      return interaction.reply({ content: '❌ Chỉ Quản trị viên mới xem được thống kê Ticket.', flags: 64 });
    }

    await interaction.deferReply();

    try {
      const ratings = await TicketRating.findAll({ where: { guildId: interaction.guild.id } });
      
      if (!ratings || ratings.length === 0) {
        return interaction.followup.send('📊 Hiện tại chưa có Ticket nào được đánh giá sao!');
      }

      let totalStars = 0;
      const count = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

      for (const r of ratings) {
        totalStars += r.rating;
        count[r.rating] = (count[r.rating] || 0) + 1;
      }

      const average = (totalStars / ratings.length).toFixed(1);

      const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('📊 Thống Kê Đánh Giá Ticket')
        .setDescription(`Tổng số lượt đánh giá: **${ratings.length}**\nĐiểm trung bình: **${average} / 5.0 ⭐**`)
        .addFields(
          { name: '⭐⭐⭐⭐⭐ (5 Sao)', value: `\`${count[5]} lượt\` - ${((count[5]/ratings.length)*100).toFixed(1)}%`, inline: false },
          { name: '⭐⭐⭐⭐ (4 Sao)', value: `\`${count[4]} lượt\` - ${((count[4]/ratings.length)*100).toFixed(1)}%`, inline: false },
          { name: '⭐⭐⭐ (3 Sao)', value: `\`${count[3]} lượt\` - ${((count[3]/ratings.length)*100).toFixed(1)}%`, inline: false },
          { name: '⭐⭐ (2 Sao)', value: `\`${count[2]} lượt\` - ${((count[2]/ratings.length)*100).toFixed(1)}%`, inline: false },
          { name: '⭐ (1 Sao)', value: `\`${count[1]} lượt\` - ${((count[1]/ratings.length)*100).toFixed(1)}%`, inline: false }
        )
        .setTimestamp()
        .setFooter({ text: 'Hệ thống CSKH', iconURL: interaction.guild.iconURL() });

      return interaction.followup.send({ embeds: [embed] });
    } catch (e) {
      console.error(e);
      return interaction.followup.send('❌ Lỗi khi lấy thống kê.');
    }
  }
};
