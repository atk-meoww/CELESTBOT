'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, resolveTargetAndArgs } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'softban',
  description: 'Ban và unban ngay lập tức để xóa tin nhắn (Chỉ Mod)',
  category: 'Moderation',
  async execute(message, args, client) {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply('❌ Bạn cần quyền **Ban Members**!');
    }
    if (!args[0]) {
      return message.reply('❌ Cú pháp: `!softban <@user|UID> [lý do]`');
    }
    
    const target = await getMember(message.guild, args[0]);
    if (!target) return message.reply('❌ Không tìm thấy user!');
    if (!target.bannable) return message.reply('❌ Bot không thể ban user này!');

    const reason = args.slice(1).join(' ') || 'Không có lý do';

    try {
      await target.send({ 
        embeds: [new EmbedBuilder().setColor('#ff6b6b').setTitle(`🔨 Bạn bị softban từ ${message.guild.name}`).addFields({ name: '📝 Lý do', value: reason }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] 
      }); 
    } catch {}

    await message.guild.members.ban(target.id, { deleteMessageSeconds: 7 * 24 * 60 * 60, reason: `${message.author.tag}: ${reason}` });
    await message.guild.members.unban(target.id, 'Softban: Tự động unban');

    await ModLog.create({ 
      guildId: message.guild.id, 
      userId: target.id, 
      moderatorId: message.author.id, 
      action: 'SOFTBAN', 
      reason: reason, 
      active: false 
    });

    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã softban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
