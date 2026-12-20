'use strict';
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { sendLog } = require('../../../handlers/utils');

module.exports = {
  name: 'lock',
  description: 'Khóa kênh (không cho everyone gửi tin nhắn)',
  category: 'Moderation',
  async execute(message, args, client) {
    if (!message.member.permissions.has('ManageChannels')) {
      return message.reply('❌ Bạn cần quyền **Manage Channels**!');
    }

    const channel = message.mentions.channels.first() || message.channel;
    
    try {
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
        [PermissionFlagsBits.SendMessages]: false
      });
      
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã lock kênh này\n\nBởi: ${message.author}`);
        
      await message.reply({ embeds: [embed] });
      await sendLog(client, embed);
    } catch (err) {
      console.error(err);
      return message.reply('❌ Đã xảy ra lỗi khi khóa kênh!');
    }
  }
};
