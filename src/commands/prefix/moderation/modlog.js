'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'modlog',
  aliases: ['history', 'modhistory'],
  description: '!modlog <@user|UID>',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    if (!args[0]) return message.reply('❌ Cú pháp: `!modlog <@user|UID>`');

    const target = await getMember(message.guild, args[0]);
    const userId = target?.id || args[0].replace(/\D/g, '');
    if (!userId) return message.reply('❌ User không hợp lệ!');

    const logs = await ModLog.findAll({ where: { guildId: message.guild.id, userId }, order: [['createdAt','DESC']], limit: 20 });
    if (!logs.length) return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ <@${userId}> không có lịch sử moderation.`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const lines = logs.map((l, i) => `**${i+1}.** \`${l.action}\` — <t:${Math.floor(new Date(l.createdAt).getTime()/1000)}:R>\n👮 <@${l.moderatorId}> | 📝 ${l.reason}`).join('\n\n');
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã modlog ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
  }
};
