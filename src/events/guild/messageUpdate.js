'use strict';
module.exports = {
  name: 'messageUpdate',
  async execute(client, oldMessage, newMessage) {
    if (!oldMessage.guild || !oldMessage.author || oldMessage.author.bot) return;
    if (oldMessage.content === newMessage.content) return;

    client.editSnipeCache.set(oldMessage.channel.id, {
      oldContent: oldMessage.content || '',
      newContent: newMessage.content || '',
      author:     oldMessage.author,
      editedAt:   new Date()
    });

    if (client.user.id === process.env.CLIENT_ID_10) {
      try {
        const GuildConfigModel = require('../../models/GuildConfig');
        const gc = await GuildConfigModel.findOne({ where: { guildId: oldMessage.guild.id } });
        if (gc?.logChannel) {
          const logChannel = oldMessage.guild.channels.cache.get(gc.logChannel);
          if (logChannel) {
            const { EmbedBuilder } = require('discord.js');
            const logEmbed = new EmbedBuilder()
              .setColor(0xFFA500)
              .setTitle('✏️ Tin nhắn được chỉnh sửa')
              .addFields(
                { name: 'Người gửi', value: `<@${oldMessage.author.id}> (${oldMessage.author.tag})`, inline: true },
                { name: 'Kênh', value: `<#${oldMessage.channel.id}>`, inline: true },
                { name: 'Nội dung cũ', value: oldMessage.content?.slice(0, 1024) || '*(Không có)*', inline: false },
                { name: 'Nội dung mới', value: newMessage.content?.slice(0, 1024) || '*(Không có)*', inline: false }
              )
              .setFooter({ text: `Message ID: ${oldMessage.id}` })
              .setTimestamp();
            await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
          }
        }
      } catch {}
    }
  }
};
