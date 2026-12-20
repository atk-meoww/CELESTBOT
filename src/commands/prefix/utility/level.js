'use strict';
const { EmbedBuilder } = require('discord.js');
const Level = require('../../../models/Level');
const { getMember } = require('../../../handlers/utils');

module.exports = {
  name: 'level',
  aliases: ['xp', 'cap'],
  description: '!level [@user] — Xem cấp độ',
  category: 'Utility',
  cooldown: 5,

  async execute(message, args, client) {
    let targetUser = message.author;
    if (args[0]) {
      const m = await getMember(message.guild, args[0]);
      if (m) targetUser = m.user;
    }

    const guildId = message.guild.id;
    const doc  = await Level.findOne({ where: { userId: targetUser.id, guildId } });
    const xp   = doc?.xp    || 0;
    const lv   = doc?.level || 0;
    const needed = lv * 100 + 100;
    const prog = Math.min(Math.floor((xp / needed) * 20), 20);
    const bar  = '█'.repeat(prog) + '░'.repeat(20 - prog);

    const all  = await Level.findAll({ where: { guildId }, order: [['level','DESC'],['xp','DESC']] });
    const pos  = all.findIndex(d => d.userId === targetUser.id) + 1;

    const embed = new EmbedBuilder()
      .setColor('#7B2FBE').setTitle(`⭐ Rank — ${targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '🏆 Cấp độ',   value: `**${lv}**`,                           inline: true },
        { name: '✨ XP',        value: `**${xp}** / **${needed}**`,            inline: true },
        { name: '📊 Xếp hạng', value: `**#${pos}** / ${all.length}`,          inline: true },
        { name: '📈 Tiến độ',  value: `\`[${bar}]\` ${Math.floor((xp/needed)*100)}%`, inline: false }
      )
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
