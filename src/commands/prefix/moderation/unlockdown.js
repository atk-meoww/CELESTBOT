'use strict';
const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
  name: 'unlockdown',
  description: '!unlockdown — Mở khóa các kênh đã lockdown',
  category: 'Moderation',
  cooldown: 10,

  async execute(message, args, client) {
    if (!message.member.permissions.has('Administrator'))
      return message.reply('❌ Bạn cần quyền **Administrator**!');

    const gc = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
    const locked = gc?.lockdownChannels || [];
    if (!locked.length) return message.reply('❌ Không có kênh nào đang bị lockdown!');

    let count = 0;
    for (const id of locked) {
      const ch = message.guild.channels.cache.get(id);
      if (ch) { try { await ch.permissionOverwrites.edit(message.guild.id, { SendMessages: null }); count++; } catch {} }
    }

    if (gc) { gc.lockdownChannels = []; await gc.save(); }
    await ModLog.create({ guildId: message.guild.id, userId: message.author.id, moderatorId: message.author.id, action: 'UNLOCKDOWN', reason: 'Unlockdown', active: false });

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã unlockdown kênh này\n\nBởi: ${message.author}`);
    await message.reply({ embeds: [embed] });
    await sendLog(client, embed);
  }
};
