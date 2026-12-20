'use strict';
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { sendLog } = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
  name: 'lockdown',
  description: '!lockdown [lý do]',
  category: 'Moderation',
  cooldown: 30,

  async execute(message, args, client) {
    if (!message.member.permissions.has('Administrator'))
      return message.reply('❌ Bạn cần quyền **Administrator**!');

    const reason = args.join(' ') || 'Lockdown khẩn cấp';
    const loadingMsg = await message.reply('🔒 Đang lockdown...');

    const textChannels = message.guild.channels.cache.filter(c => c.type === 0);
    const locked = [];
    for (const [, ch] of textChannels) {
      try {
        const perms = ch.permissionOverwrites.cache.get(message.guild.id);
        if (!perms?.deny?.has(PermissionFlagsBits.SendMessages)) {
          await ch.permissionOverwrites.edit(message.guild.id, { SendMessages: false });
          locked.push(ch.id);
        }
      } catch {}
    }

    const gc = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
    if (gc) { const prev = gc.lockdownChannels || []; gc.lockdownChannels = [...new Set([...prev, ...locked])]; await gc.save(); }
    else await GuildConfig.create({ guildId: message.guild.id, lockdownChannels: locked });

    await ModLog.create({ guildId: message.guild.id, userId: message.author.id, moderatorId: message.author.id, action: 'LOCKDOWN', reason, active: false });

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã lockdown kênh này\n\nBởi: ${message.author}`);

    await loadingMsg.edit({ content: null, embeds: [embed] });
    await sendLog(client, embed);
  }
};
