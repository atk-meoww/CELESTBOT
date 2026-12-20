'use strict';
const { EmbedBuilder } = require('discord.js');
const { isAdmin } = require('../../../handlers/utils');

module.exports = {
  name: 'tb',
  aliases: ['thongbao', 'announce', 'tb'],
  description: '!tb <nội dung> - Gửi thông báo cho toàn server',
  category: 'Admin',
  cooldown: 10,

  async execute(message, args, client) {
    if (!isAdmin(message.author.id) && !message.member.permissions.has('Administrator'))
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Chỉ **Admin/Owner** mới dùng được!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })], flags: 64 });

    const content = args.join(' ');
    if (!content) return message.reply('❌ Cú pháp: `!tb <nội dung thông báo>`');

    const chId = process.env.ANNOUNCE_CHANNEL_ID;
    const ch   = message.guild.channels.cache.get(chId);
    if (!ch) return message.reply('❌ Không tìm thấy kênh thông báo! Kiểm tra `ANNOUNCE_CHANNEL_ID` trong .env');

    const roleId = process.env.MEMBER_ROLE_ID;
    const embed  = new EmbedBuilder()
      .setColor('#7B2FBE').setTitle('📢 Thông Báo')
      .setDescription(content)
      .setFooter({ text: message.author.tag, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    await ch.send({ content: roleId ? `<@&${roleId}>` : '', embeds: [embed] });
    await message.delete().catch(() => {});
    const m = await message.channel.send({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ Đã gửi thông báo vào <#${chId}>!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    setTimeout(() => m.delete().catch(() => {}), 4000);
  }
};
