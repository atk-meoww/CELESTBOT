'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember } = require('../../../handlers/utils');

module.exports = {
  name: 'userinfo',
  aliases: ['ui', 'whois', 'user'],
  description: '!userinfo [@user] — Thông tin thành viên',
  category: 'Utility',
  cooldown: 5,

  async execute(message, args, client) {
    let member = message.member;
    if (args[0]) {
      const m = await getMember(message.guild, args[0]);
      if (m) member = m;
    }
    const user  = member.user;
    const roles = member.roles.cache.filter(r => r.id !== message.guild.id).sort((a,b) => b.position - a.position);

    const embed = new EmbedBuilder()
      .setColor(member.displayHexColor || '#7B2FBE').setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '🪪 ID',             value: user.id,                                                                                    inline: true },
        { name: '🤖 Bot',            value: user.bot ? 'Có' : 'Không',                                                                  inline: true },
        { name: '📅 Tạo tài khoản',  value: `<t:${Math.floor(user.createdTimestamp/1000)}:R>`,                                          inline: true },
        { name: '📥 Vào server',      value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime()/1000)}:R>` : 'N/A',           inline: true },
        { name: '✨ Boost',           value: member.premiumSince ? `<t:${Math.floor(member.premiumSince.getTime()/1000)}:R>` : 'Không', inline: true },
        { name: '🎭 Nickname',        value: member.nickname || 'Không',                                                                 inline: true },
        { name: `🎭 Roles (${roles.size})`, value: (roles.size ? roles.map(r => r.toString()).slice(0,10).join(', ') : '_Không có_').slice(0,1024), inline: false }
      )
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
