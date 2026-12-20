'use strict';
const { EmbedBuilder } = require('discord.js');
const { isOwner, getMember, addAdminConfig } = require('../../../handlers/utils');

module.exports = {
  name: 'addadmin',
  description: 'Thêm admin vào hệ thống (Chỉ Owner)',
  category: 'Admin',
  async execute(message, args) {
    if (!isOwner(message.author.id)) {
      return message.reply('❌ Lệnh này chỉ dành cho Owner!');
    }
    if (!args[0]) {
      return message.reply('❌ Cú pháp: `!addadmin <@user|UID>`');
    }
    const target = await getMember(message.guild, args[0]);
    if (!target) return message.reply('❌ Không tìm thấy user!');

    addAdminConfig(target.id);

    const embed = new EmbedBuilder()
      .setColor('#2ecc71')
      .setTitle('✅ Thêm Admin')
      .setDescription(`Đã thêm quyền Admin cho ${target.user.tag} (${target.id})`)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
      .setTimestamp();
    
    await message.reply({ embeds: [embed] });
  }
};
