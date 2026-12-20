'use strict';
const { EmbedBuilder } = require('discord.js');
const { isOwner, getMember, removeAdminConfig } = require('../../../handlers/utils');

module.exports = {
  name: 'removeadmin',
  description: 'Xóa admin khỏi hệ thống (Chỉ Owner)',
  category: 'Admin',
  async execute(message, args) {
    if (!isOwner(message.author.id)) {
      return message.reply('❌ Lệnh này chỉ dành cho Owner!');
    }
    if (!args[0]) {
      return message.reply('❌ Cú pháp: `!removeadmin <@user|UID>`');
    }
    const target = await getMember(message.guild, args[0]);
    if (!target) return message.reply('❌ Không tìm thấy user!');

    removeAdminConfig(target.id);

    const embed = new EmbedBuilder()
      .setColor('#e74c3c')
      .setTitle('❌ Xóa Admin')
      .setDescription(`Đã xóa quyền Admin của ${target.user.tag} (${target.id})`)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
      .setTimestamp();
    
    await message.reply({ embeds: [embed] });
  }
};
