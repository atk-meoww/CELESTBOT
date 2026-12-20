'use strict';
const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'unban',
  description: '!unban <UID> [lý do]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('BanMembers'))
      return message.reply('❌ Bạn cần quyền **Ban Members**!');
    if (!args[0]) return message.reply('❌ Cú pháp: `!unban <UID> [lý do]`');

    const userId = args[0].replace(/\D/g, '');
    if (!userId) return message.reply('❌ ID không hợp lệ!');
    const reason = args.slice(1).join(' ') || 'Không có lý do';

    try {
      const ban = await message.guild.bans.fetch(userId);
      await message.guild.bans.remove(userId, `${message.author.tag}: ${reason}`);
      await ModLog.create({ guildId: message.guild.id, userId, moderatorId: message.author.id, action: 'UNBAN', reason, active: false });

      const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã unban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
      await message.reply({ embeds: [embed] });
      await sendLog(client, embed);
    } catch {
      message.reply('❌ Không tìm thấy user trong danh sách ban!');
    }
  }
};
