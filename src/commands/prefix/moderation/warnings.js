'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember } = require('../../../handlers/utils');
const Warn = require('../../../models/Warn');

module.exports = {
  name: 'warnings',
  aliases: ['warns', 'warnlist'],
  description: '!warnings <@user|UID>',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ModerateMembers'))
      return message.reply('❌ Bạn cần quyền **Moderate Members**!');
    if (!args[0]) return message.reply('❌ Cú pháp: `!warnings <@user|UID>`');

    const target = await getMember(message.guild, args[0]);
    const userId = target?.id || args[0].replace(/\D/g, '');
    if (!userId) return message.reply('❌ User không hợp lệ!');

    const list = await Warn.findAll({ where: { guildId: message.guild.id, userId, active: true }, order: [['createdAt', 'DESC']], limit: 20 });
    if (!list.length) return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ <@${userId}> không có warn nào.`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const lines = list.map((w, i) => `**${i+1}.** ID:\`${w.id}\`\n📝 ${w.reason}\n👮 <@${w.moderatorId}> — <t:${Math.floor(new Date(w.createdAt).getTime()/1000)}:R>`).join('\n\n');
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã warnings ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
  }
};
