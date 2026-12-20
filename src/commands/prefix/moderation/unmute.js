'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember, sendLog, resolveTargetAndArgs } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'unmute',
  description: '!unmute <@user|UID> [lý do]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    const { target, argsOffset } = await resolveTargetAndArgs(message, args);
    if (!target) return message.reply('❌ Cú pháp: `!unmute <@user|UID>` hoặc Reply tin nhắn của người cần xử lý!');
    if (!target.isCommunicationDisabled()) return message.reply('❌ User này không bị mute!');
    const reason = args.slice(argsOffset).join(' ') || 'Không có lý do';

    await target.timeout(null, `${message.author.tag}: ${reason}`);
    await ModLog.create({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, action: 'UNMUTE', reason, active: false });
    await ModLog.update({ active: false }, { where: { guildId: message.guild.id, userId: target.id, action: 'TEMPMUTE', active: true } });

    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setDescription(`Đã unmute ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
