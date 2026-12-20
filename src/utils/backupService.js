'use strict';
/**
 * backupService.js
 * Sao lưu & khôi phục cấu trúc server (role, kênh, permission overwrites)
 * để phục hồi nhanh sau khi bị raid/nuke.
 *
 * Chiến lược restore = "REPAIR MODE": chỉ tạo lại role/kênh đang bị THIẾU
 * (so khớp theo tên) và khôi phục quyền @everyone. Không bao giờ xóa
 * role/kênh đang tồn tại — an toàn để chạy nhiều lần mà không sợ nhân đôi
 * hay mất dữ liệu hiện có.
 */

const { ChannelType } = require('discord.js');

const CHANNEL_TYPE_MAP = {
  [ChannelType.GuildText]:         'text',
  [ChannelType.GuildVoice]:        'voice',
  [ChannelType.GuildCategory]:     'category',
  [ChannelType.GuildAnnouncement]: 'announcement',
  [ChannelType.GuildStageVoice]:   'stage',
  [ChannelType.GuildForum]:        'forum',
};
const REVERSE_TYPE_MAP = Object.fromEntries(
  Object.entries(CHANNEL_TYPE_MAP).map(([k, v]) => [v, Number(k)])
);

function snapshotGuild(guild) {
  const roles = guild.roles.cache
    .filter(r => r.id !== guild.id && !r.managed)
    .sort((a, b) => b.position - a.position)
    .map(r => ({
      oldId:       r.id,
      name:        r.name,
      color:       r.color,
      hoist:       r.hoist,
      mentionable: r.mentionable,
      permissions: r.permissions.bitfield.toString(),
      position:    r.position,
    }));

  const channels = guild.channels.cache
    .filter(c => CHANNEL_TYPE_MAP[c.type] !== undefined)
    .sort((a, b) => (a.type === ChannelType.GuildCategory ? -1 : 1) - (b.type === ChannelType.GuildCategory ? -1 : 1) || a.rawPosition - b.rawPosition)
    .map(c => ({
      oldId:            c.id,
      name:             c.name,
      type:             CHANNEL_TYPE_MAP[c.type],
      parentOldId:      c.parentId || null,
      position:         c.rawPosition,
      topic:            c.topic || null,
      nsfw:             c.nsfw || false,
      bitrate:          c.bitrate || undefined,
      userLimit:        c.userLimit || undefined,
      rateLimitPerUser: c.rateLimitPerUser || undefined,
      overwrites: c.permissionOverwrites.cache.map(o => ({
        id:   o.id,
        type: o.type,
        allow: o.allow.bitfield.toString(),
        deny:  o.deny.bitfield.toString(),
      })),
    }));

  return {
    guildId:             guild.id,
    guildName:           guild.name,
    takenAt:             new Date().toISOString(),
    everyonePermissions: guild.roles.everyone.permissions.bitfield.toString(),
    roles,
    channels,
  };
}

async function createBackup(guild, { label = 'Backup thủ công', type = 'manual', createdBy = 'system' } = {}) {
  const ServerBackup = require('../models/ServerBackup');
  const snap = snapshotGuild(guild);
  return ServerBackup.create({
    guildId:      guild.id,
    label,
    type,
    createdBy,
    roleCount:    snap.roles.length,
    channelCount: snap.channels.length,
    data:         JSON.stringify(snap),
  });
}

async function listBackups(guildId, limit = 10) {
  const ServerBackup = require('../models/ServerBackup');
  return ServerBackup.findAll({ where: { guildId }, order: [['createdAt', 'DESC']], limit });
}

async function getBackup(guildId, backupId) {
  const ServerBackup = require('../models/ServerBackup');
  return ServerBackup.findOne({ where: { id: backupId, guildId } });
}

async function deleteBackup(guildId, backupId) {
  const backup = await getBackup(guildId, backupId);
  if (!backup) return false;
  await backup.destroy();
  return true;
}

async function pruneOldBackups(guildId, keep = 10) {
  const ServerBackup = require('../models/ServerBackup');
  const all = await ServerBackup.findAll({ where: { guildId }, order: [['createdAt', 'DESC']] });
  const stale = all.slice(keep);
  for (const b of stale) await b.destroy().catch(() => {});
}

/**
 * Khôi phục "repair mode": tạo lại role/kênh bị thiếu (so khớp theo tên),
 * gán lại permission overwrites, và reset quyền @everyone về đúng backup.
 * KHÔNG xóa bất kỳ role/kênh nào đang tồn tại.
 */
async function restoreBackup(guild, backupId, { actorTag = 'Hệ thống' } = {}) {
  const backup = await getBackup(guild.id, backupId);
  if (!backup) throw new Error('Không tìm thấy bản backup này.');
  const snap = JSON.parse(backup.data);

  const result = { rolesCreated: [], channelsCreated: [], everyoneRestored: false, errors: [] };

  try {
    if (snap.everyonePermissions) {
      const current = guild.roles.everyone.permissions.bitfield.toString();
      if (current !== snap.everyonePermissions) {
        await guild.roles.everyone.setPermissions(BigInt(snap.everyonePermissions), `Khôi phục backup #${backup.id} bởi ${actorTag}`);
        result.everyoneRestored = true;
      }
    }
  } catch (e) {
    result.errors.push(`Quyền @everyone: ${e.message}`);
  }

  const roleIdMap = new Map();
  for (const r of snap.roles) {
    const existing = guild.roles.cache.find(gr => gr.name === r.name && !gr.managed);
    if (existing) { roleIdMap.set(r.oldId, existing.id); continue; }
    try {
      const created = await guild.roles.create({
        name:        r.name,
        color:       r.color || undefined,
        hoist:       r.hoist,
        mentionable: r.mentionable,
        permissions: BigInt(r.permissions),
        reason:      `Khôi phục backup #${backup.id} bởi ${actorTag}`,
      });
      roleIdMap.set(r.oldId, created.id);
      result.rolesCreated.push(created.name);
      await sleep(300);
    } catch (e) {
      result.errors.push(`Role "${r.name}": ${e.message}`);
    }
  }

  const channelIdMap = new Map();
  const ordered = [...snap.channels].sort((a, b) => (a.type === 'category' ? 0 : 1) - (b.type === 'category' ? 0 : 1));

  for (const c of ordered) {
    const existing = guild.channels.cache.find(gc => gc.name === c.name && CHANNEL_TYPE_MAP[gc.type] === c.type);
    if (existing) { channelIdMap.set(c.oldId, existing.id); continue; }
    try {
      const parentId = c.parentOldId ? (channelIdMap.get(c.parentOldId) || null) : null;
      const overwrites = c.overwrites
        .map(o => {
          let mappedId;
          if (o.id === snap.guildId) mappedId = guild.id;
          else if (o.type === 0) mappedId = roleIdMap.get(o.id);
          else mappedId = o.id;
          if (!mappedId) return null;
          return { id: mappedId, type: o.type, allow: BigInt(o.allow), deny: BigInt(o.deny) };
        })
        .filter(Boolean);

      const created = await guild.channels.create({
        name:             c.name,
        type:             REVERSE_TYPE_MAP[c.type] ?? ChannelType.GuildText,
        parent:           parentId,
        topic:            c.topic || undefined,
        nsfw:             c.nsfw,
        bitrate:          c.bitrate,
        userLimit:        c.userLimit,
        rateLimitPerUser: c.rateLimitPerUser,
        permissionOverwrites: overwrites,
        reason: `Khôi phục backup #${backup.id} bởi ${actorTag}`,
      });
      channelIdMap.set(c.oldId, created.id);
      result.channelsCreated.push(created.name);
      await sleep(400);
    } catch (e) {
      result.errors.push(`Kênh "${c.name}": ${e.message}`);
    }
  }

  return result;
}

async function applyTemplate(guild, snap, { actorTag = 'Hệ thống' } = {}) {
  const result = { rolesCreated: [], channelsCreated: [], errors: [] };

  const channelsToDelete = guild.channels.cache.filter(c => c.id !== guild.rulesChannelId && c.id !== guild.publicUpdatesChannelId);
  for (const c of channelsToDelete.values()) {
    try { await c.delete(`Xóa để Setup Template bởi ${actorTag}`); await sleep(200); } catch (e) {}
  }

  const rolesToDelete = guild.roles.cache.filter(r => r.id !== guild.id && !r.managed && r.editable);
  for (const r of rolesToDelete.values()) {
    try { await r.delete(`Xóa để Setup Template bởi ${actorTag}`); await sleep(200); } catch (e) {}
  }

  try {
    if (snap.everyonePermissions) await guild.roles.everyone.setPermissions(BigInt(snap.everyonePermissions), `Setup Template`);
  } catch (e) { result.errors.push(`Quyền @everyone: ${e.message}`); }

  const roleIdMap = new Map();
  for (const r of snap.roles) {
    try {
      const created = await guild.roles.create({
        name: r.name, color: r.color || undefined, hoist: r.hoist, mentionable: r.mentionable,
        permissions: BigInt(r.permissions), reason: `Setup Template bởi ${actorTag}`
      });
      roleIdMap.set(r.oldId, created.id);
      result.rolesCreated.push(created.name);
      await sleep(300);
    } catch (e) { result.errors.push(`Role "${r.name}": ${e.message}`); }
  }

  const channelIdMap = new Map();
  const ordered = [...snap.channels].sort((a, b) => (a.type === 'category' ? 0 : 1) - (b.type === 'category' ? 0 : 1));

  for (const c of ordered) {
    try {
      const parentId = c.parentOldId ? (channelIdMap.get(c.parentOldId) || null) : null;
      const overwrites = c.overwrites.map(o => {
        let mappedId;
        if (o.id === snap.guildId) mappedId = guild.id;
        else if (o.type === 0) mappedId = roleIdMap.get(o.id);
        else mappedId = o.id;
        if (!mappedId) return null;
        return { id: mappedId, type: o.type, allow: BigInt(o.allow), deny: BigInt(o.deny) };
      }).filter(Boolean);

      const created = await guild.channels.create({
        name: c.name, type: REVERSE_TYPE_MAP[c.type] ?? ChannelType.GuildText, parent: parentId,
        topic: c.topic || undefined, nsfw: c.nsfw, bitrate: c.bitrate, userLimit: c.userLimit,
        rateLimitPerUser: c.rateLimitPerUser, permissionOverwrites: overwrites, reason: `Setup Template bởi ${actorTag}`
      });
      channelIdMap.set(c.oldId, created.id);
      result.channelsCreated.push(created.name);
      await sleep(400);
    } catch (e) { result.errors.push(`Kênh "${c.name}": ${e.message}`); }
  }
  return result;
}

function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

module.exports = { snapshotGuild, createBackup, listBackups, getBackup, deleteBackup, pruneOldBackups, restoreBackup, applyTemplate };
