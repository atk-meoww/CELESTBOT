'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, resolveTargetAndArgs } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'kick',
  description: '!kick <@user|UID> [lý do]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('KickMembers'))
      return message.reply('❌ Bạn cần quyền **Kick Members**!');
    const { target, argsOffset } = await resolveTargetAndArgs(message, args);
    if (!target) return message.reply('❌ Cú pháp: `!kick <@user|UID>` hoặc Reply tin nhắn của người cần xử lý!');
    if (!target.kickable) return message.reply('❌ Bot không thể kick user này!');
    const reason = args.slice(argsOffset).join(' ') || 'Không có lý do';

    try { await target.send({ embeds: [new EmbedBuilder().setColor('#F9CA24').setTitle(`👢 Bạn bị kick khỏi ${message.guild.name}`).addFields({ name: '📝 Lý do', value: reason }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] }); } catch {}

    await target.kick(`${message.author.tag}: ${reason}`);
    await ModLog.create({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, action: 'KICK', reason, active: false });

    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`Đã kick ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
