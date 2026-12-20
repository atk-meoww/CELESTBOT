'use strict';
/**
 * trapHandler.js
 * Xử lý logic khi ai nhắn tin vào trap channel:
 *   1. Xóa tin nhắn ngay lập tức
 *   2. Softban người dùng (ban + unban ngay → xóa 1 ngày tin nhắn)
 *   3. Ghi TrapLog để khi họ rejoin sẽ bị mute 24h tự động
 *   4. Ghi ModLog
 */

const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

const recentlyTrapped = new Map();
const COOLDOWN_MS = 10_000;

/**
 * Kiểm tra và xử lý tin nhắn vào trap channel
 * @param {Message} message
 * @returns {Promise<boolean>} true nếu đây là trap action
 */
async function handleTrapMessage(message) {
  if (message.author.bot) return false;
  if (!message.guild)      return false;

  const TrapChannel = require('../models/TrapChannel');
  const trap = await TrapChannel.findOne({
    where: { channelId: message.channel.id, active: true }
  });
  if (!trap) return false;

  const { guild, author, channel } = message;
  const cacheKey = `${guild.id}_${author.id}`;

  const last = recentlyTrapped.get(cacheKey);
  if (last && Date.now() - last < COOLDOWN_MS) return true;
  recentlyTrapped.set(cacheKey, Date.now());

  const me = guild.members.me;
  if (!me?.permissions.has(PermissionFlagsBits.BanMembers)) return false;

  const member = await guild.members.fetch(author.id).catch(() => null);
  if (!member) return false;

  if (member.permissions.has(PermissionFlagsBits.Administrator)) return false;
  if (member.permissions.has(PermissionFlagsBits.ManageGuild))   return false;

  try {

    await message.delete().catch(() => {});

    await author.send({
      embeds: [new EmbedBuilder()
        .setColor('#FF4500')
        .setTitle('⛔ Bạn Đã Bị Softban Khỏi Server!')
        .setDescription('Bạn vừa nhắn vào kênh bẫy nên đã bị softban khỏi server. Bạn có thể quay lại bằng link: https://discord.gg/yxqNYJMkzN')
        .setFooter({ text: guild.name })
        .setTimestamp()]
    }).catch(() => {});

    await guild.members.ban(author.id, {
      deleteMessageSeconds: 86400,
      reason: `🪤 Trap Channel — ${channel.name}`
    });
    await new Promise(r => setTimeout(r, 1500));
    await guild.members.unban(author.id, 'Softban from trap — auto unban').catch(() => {});

    const TrapLog = require('../models/TrapLog');
    await TrapLog.upsert({
      guildId:      guild.id,
      userId:       author.id,
      channelId:    channel.id,
      status:       'pending',
      softbannedAt: new Date(),
      muteUntil:    null
    });

    trap.triggerCount = (trap.triggerCount || 0) + 1;
    await trap.save();

    const ModLog = require('../models/ModLog');
    await ModLog.create({
      guildId:     guild.id,
      userId:      author.id,
      moderatorId: message.client.user.id,
      action:      'SOFTBAN',
      reason:      `🪤 Trap Channel: #${channel.name} — Tin nhắn bị xóa tự động`,
      active:      false
    }).catch(() => {});

    const GuildConfig = require('../models/GuildConfig');
    const gc = await GuildConfig.findOne({ where: { guildId: guild.id } });
    const logChId = gc?.logChannel;

    if (logChId) {
      const logCh = guild.channels.cache.get(logChId);
      if (logCh) {
        await logCh.send({
          embeds: [new EmbedBuilder()
            .setColor('#FF4500')
            .setTitle('🪤 TRAP TRIGGERED!')
            .setThumbnail(author.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: '👤 Nạn nhân',   value: `${author.tag} (<@${author.id}>)`,      inline: true },
              { name: '📌 Kênh bẫy',   value: `<#${channel.id}>`,                     inline: true },
              { name: '⚡ Hành động',   value: '**Softban** + sẽ **Mute 24h** khi rejoin', inline: false },
              { name: '🗑️ Tin nhắn',   value: `\`${(message.content || '(media/embed)').slice(0, 200)}\``, inline: false },
              { name: '📊 Tổng trap',  value: `Kênh này đã trap **${trap.triggerCount}** người`, inline: false }
            )
            .setFooter({ text: 'Khánh Linh Trap System' })
            .setTimestamp()]
        }).catch(() => {});
      }
    }

    return true;
  } catch (err) {
    console.error('[TrapHandler] Error:', err.message);
    return false;
  }
}

/**
 * Xử lý khi member rejoin — tự động mute 24h nếu đã bị trap
 * @param {GuildMember} member
 */
async function handleTrapRejoin(member) {
  const { guild } = member;
  try {
    const TrapLog = require('../models/TrapLog');
    const log = await TrapLog.findOne({
      where: { guildId: guild.id, userId: member.user.id, status: 'pending' }
    });
    if (!log) return;

    const GuildConfig = require('../models/GuildConfig');
    const gc = await GuildConfig.findOne({ where: { guildId: guild.id } });
    const muteRoleId = gc?.muteRole || process.env.MUTE_ROLE_ID;

    const MUTE_DURATION_MS = 24 * 60 * 60 * 1000;
    const muteUntil = new Date(Date.now() + MUTE_DURATION_MS);

    let mutedVia = null;

    if (guild.members.me?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      await member.timeout(MUTE_DURATION_MS, '🪤 Trap — Mute 24h khi rejoin').catch(() => {});
      mutedVia = 'timeout';
    }

    else if (muteRoleId) {
      const muteRole = guild.roles.cache.get(muteRoleId);
      if (muteRole) {
        await member.roles.add(muteRole, '🪤 Trap — Mute 24h khi rejoin').catch(() => {});
        mutedVia = 'role';

        setTimeout(async () => {
          const m = await guild.members.fetch(member.user.id).catch(() => null);
          if (m) await m.roles.remove(muteRole, 'Trap mute expired').catch(() => {});
        }, MUTE_DURATION_MS);
      }
    }

    log.status    = 'muted';
    log.muteUntil = muteUntil;
    await log.save();

    const ModLog = require('../models/ModLog');
    await ModLog.create({
      guildId:     guild.id,
      userId:      member.user.id,
      moderatorId: member.client.user.id,
      action:      'TEMPMUTE',
      reason:      '🪤 Trap — Rejoin sau khi bị softban từ trap channel',
      duration:    MUTE_DURATION_MS,
      expiresAt:   muteUntil,
      active:      true
    }).catch(() => {});

    const logChId = gc?.logChannel;
    if (logChId) {
      const logCh = guild.channels.cache.get(logChId);
      logCh?.send({
        embeds: [new EmbedBuilder()
          .setColor('#F59E0B')
          .setTitle('🔇 Trap Rejoin — Auto Mute 24h')
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .addFields(
            { name: '👤 Người dùng', value: `${member.user.tag} (<@${member.user.id}>)`, inline: true },
            { name: '⏰ Mute đến',   value: `<t:${Math.floor(muteUntil.getTime() / 1000)}:F>`,      inline: true },
            { name: '🔧 Phương thức', value: mutedVia === 'timeout' ? 'Discord Timeout' : 'Mute Role', inline: true }
          )
          .setFooter({ text: 'Khánh Linh Trap System' })
          .setTimestamp()]
      }).catch(() => {});
    }

    await member.user.send({
      embeds: [new EmbedBuilder()
        .setColor('#F59E0B')
        .setTitle('🔇 Bạn Đã Bị Mute Khi Rejoin!')
        .setDescription(
          `Do bạn đã vi phạm quy tắc tại **${guild.name}** trước đó,\n` +
          `bạn sẽ bị **Mute trong 24 giờ** kể từ khi join lại.\n\n` +
          `> Hết hạn: <t:${Math.floor(muteUntil.getTime() / 1000)}:F>`
        )
        .setFooter({ text: guild.name })
        .setTimestamp()]
    }).catch(() => {});

  } catch (err) {
    console.error('[TrapHandler] Rejoin error:', err.message);
  }
}

module.exports = { handleTrapMessage, handleTrapRejoin };
