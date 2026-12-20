'use strict';
const { EmbedBuilder } = require('discord.js');
const Warn = require('../../../models/Warn');

module.exports = {
  name: 'unwarn',
  description: '!unwarn <warn-ID>',
  category: 'Moderation',
  cooldown: 3,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    const warnId = parseInt(args[0]);
    if (!warnId) return message.reply('❌ Cú pháp: `!unwarn <warn-ID>`');

    const warn = await Warn.findOne({ where: { id: warnId, guildId: message.guild.id, active: true } });
    if (!warn) return message.reply('❌ Không tìm thấy warn này!');

    await warn.update({ active: false });
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã gỡ cảnh cáo ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
  }
};
