'use strict';
const { EmbedBuilder } = require('discord.js');
const AutomodConfig = require('../../models/AutomodConfig');

module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild || !message.author || message.author.bot) return;

    client.snipeCache.set(message.channel.id, {
      content:    message.content || '',
      author:     message.author,
      attachments:message.attachments,
      deletedAt:  new Date()
    });

    if (client.user.id === process.env.CLIENT_ID_10) {
      try {
        const GuildConfigModel = require('../../models/GuildConfig');
        const gc = await GuildConfigModel.findOne({ where: { guildId: message.guild.id } });
        if (gc?.logChannel) {
          const logChannel = message.guild.channels.cache.get(gc.logChannel);
          if (logChannel) {
            const logEmbed = new EmbedBuilder()
              .setColor(0xFF0000)
              .setTitle('🗑️ Tin nhắn bị xóa')
              .addFields(
                { name: 'Người gửi', value: `<@${message.author.id}> (${message.author.tag})`, inline: true },
                { name: 'Kênh', value: `<#${message.channel.id}>`, inline: true },
                { name: 'Nội dung', value: message.content?.slice(0, 1024) || '*(Không có nội dung văn bản)*', inline: false }
              )
              .setFooter({ text: `Message ID: ${message.id}` })
              .setTimestamp();
            await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
          }
        }
      } catch {}
      return;
    }

    if (client.user.id !== process.env.CLIENT_ID) return;

    const hasMentions = message.mentions?.users?.size > 0 || message.mentions?.roles?.size > 0 || message.mentions?.everyone;
    if (!hasMentions) return;

    if (client.botDeletedMessages && client.botDeletedMessages.has(message.id)) {
      client.botDeletedMessages.delete(message.id);
      return;
    }

    const timeSincePost = Date.now() - message.createdTimestamp;

    if (timeSincePost > 10 * 60 * 1000) return;

    try {
      const amod = await AutomodConfig.findOne({ where: { guildId: message.guild.id } });
      if (!amod?.antiGhostPing) return;

      let mentionedText = '';
      if (message.mentions.everyone) {
        mentionedText = '@everyone / @here';
      } else {
        const pings = [
          ...message.mentions.users.map(u => u.toString()),
          ...message.mentions.roles.map(r => r.toString())
        ];
        mentionedText = pings.join(', ') || 'Không xác định';
      }

      const embed = new EmbedBuilder()
        .setColor(0xED4245)
        .setTitle('🚨 Phát hiện Ghost Ping')
        .addFields(
          { name: 'Người gửi', value: `<@${message.author.id}> (${message.author.tag})`, inline: true },
          { name: 'Kênh', value: `<#${message.channel.id}>`, inline: true },
          { name: 'Đã ping', value: mentionedText, inline: false },
          { name: 'Nội dung tin nhắn', value: message.content?.slice(0, 1000) || '*(trống / chỉ có ảnh)*' },
          { name: 'Thời gian tồn tại', value: `${Math.round(timeSincePost / 1000)} giây` }
        )
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();

      const GuildConfigModel = require('../../models/GuildConfig');
      const gc = await GuildConfigModel.findOne({ where: { guildId: message.guild.id } });
      let logChannel = null;
      if (gc?.logChannel) logChannel = message.guild.channels.cache.get(gc.logChannel);
      else if (gc?.staffLogChannel) logChannel = message.guild.channels.cache.get(gc.staffLogChannel);

      await message.channel.send({ embeds: [embed] }).catch(() => {});

      if (logChannel && logChannel.id !== message.channel.id) {
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    } catch {}
  }
};
