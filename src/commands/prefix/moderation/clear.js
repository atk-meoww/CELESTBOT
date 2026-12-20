'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember } = require('../../../handlers/utils');

module.exports = {
  name: 'clear',
  aliases: ['purge', 'delete'],
  description: '!clear <1-100> [@user]',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {
    if (!message.member.permissions.has('ManageMessages'))
      return message.reply('❌ Bạn cần quyền **Manage Messages**!');

    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100)
      return message.reply('❌ Cú pháp: `!clear <1-100> [@user]`\n_(Số lượng phải từ 1-100)_');

    let filterMember = null;
    if (args[1]) filterMember = await getMember(message.guild, args[1]);

    await message.delete().catch(() => {});

    let messages = await message.channel.messages.fetch({ limit: 100 });
    const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    messages = [...messages.values()].filter(m => m.createdTimestamp >= cutoff);
    if (filterMember) messages = messages.filter(m => m.author.id === filterMember.id);
    messages = messages.slice(0, amount);

    if (!messages.length) {
      const m = await message.channel.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Không có tin nhắn nào để xóa!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      return setTimeout(() => m.delete().catch(() => {}), 3000);
    }

    const deleted = await message.channel.bulkDelete(messages, true);
    const confirm = await message.channel.send({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ Đã xóa **${deleted.size}** tin nhắn${filterMember ? ` của ${filterMember}` : ''}.`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    setTimeout(() => confirm.delete().catch(() => {}), 3000);
  }
};
