'use strict';
const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    if (client.user.id !== (process.env.CLIENT_ID_10 || process.env.CLIENT_ID)) return;
    try {
      const InvitedMember = require('../../models/InvitedMember');
      const InviteUser = require('../../models/InviteUser');
      const record = await InvitedMember.findOne({ where: { guildId: member.guild.id, userId: member.user.id } });
      if (record && record.inviterId) {
        const invUser = await InviteUser.findOne({ where: { guildId: member.guild.id, userId: record.inviterId } });
        if (invUser) {
          invUser.leaves += 1;
          await invUser.save();
        }
      }
    } catch(e) {}

    try {
      if (!member.guild) return;
      const gc = await GuildConfig.findOne({ where: { guildId: member.guild.id } });
      if (!gc?.leaveChannel) return;
      const ch = member.guild.channels.cache.get(gc.leaveChannel);
      if (!ch) return;
      const embed = new EmbedBuilder()
        .setColor('#ff4757')
        .setTitle('👋 Thành Viên Rời Server')
        .setDescription(`**${member.user.tag}** đã rời khỏi **${member.guild.name}**.`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: '📅 Tham gia lúc', value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:R>` : 'Không rõ', inline: true },
          { name: '👥 Còn lại', value: `${member.guild.memberCount} thành viên`, inline: true }
        )
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();
      await ch.send({ embeds: [embed] }).catch(() => {});
    } catch {}

    try {
      const Ticket = require('../../models/Ticket');
      const { closeTicket } = require('../../utils/ticketManager');
      const openTickets = await Ticket.findAll({
        where: { guildId: member.guild.id, userId: member.user.id, status: 'open' }
      });
      for (const ticket of openTickets) {
        const channel = member.guild.channels.cache.get(ticket.channelId);
        if (channel) {

          await channel.send({ content: `👋 Người tạo Ticket (**${member.user.tag}**) đã rời khỏi server. Ticket sẽ được tự động đóng!` }).catch(() => {});
          await closeTicket(channel, client.user, client, ticket).catch(() => {});
        } else {
          await ticket.update({ status: 'closed', closedAt: new Date() }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('[Ticket Auto-close on Leave] Error:', err.message);
    }
  }
};
