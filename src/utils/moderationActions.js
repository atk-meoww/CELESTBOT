'use strict';
/**
 * moderationActions.js
 * Logic dùng chung cho các thao tác moderation hàng loạt (mass unban).
 */

const { AuditLogEvent } = require('discord.js');

/**
 * Lấy TOÀN BỘ danh sách ban của server (tự phân trang vì Discord giới hạn
 * 1000 kết quả/request).
 */
async function fetchAllBans(guild) {
  const bans = [];
  let after;
  for (;;) {
    const page = await guild.bans.fetch({ limit: 1000, after });
    if (!page.size) break;
    bans.push(...page.values());
    if (page.size < 1000) break;
    after = page.last().user.id;
  }
  return bans;
}

/**
 * Tìm những user bị ban trong X phút gần đây, dựa vào Audit Log, đối chiếu
 * với danh sách ban hiện tại (loại bỏ user đã được unban thủ công).
 */
async function findRecentBans(guild, minutes) {
  const cutoff = Date.now() - minutes * 60_000;
  const currentBans = await fetchAllBans(guild);
  const currentBanIds = new Set(currentBans.map(b => b.user.id));

  const recentIds = new Set();
  let before;

  for (let page = 0; page < 10; page++) {
    const log = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 100, before });
    if (!log.entries.size) break;

    let sawOldEntry = false;
    for (const entry of log.entries.values()) {
      if (entry.createdTimestamp >= cutoff) {
        if (entry.targetId && currentBanIds.has(entry.targetId)) recentIds.add(entry.targetId);
      } else {
        sawOldEntry = true;
      }
    }
    before = log.entries.last()?.id;
    if (sawOldEntry || !before) break;
  }

  return currentBans.filter(b => recentIds.has(b.user.id));
}

/**
 * Gỡ ban danh sách user tuần tự (tránh rate limit), trả về {success, failed}.
 * @param {Guild} guild
 * @param {Array<{user:User}>} bans
 * @param {{reason?:string, onProgress?:(done:number,total:number)=>void}} opts
 */
async function bulkUnban(guild, bans, { reason = 'Mass unban', onProgress } = {}) {
  const success = [];
  const failed = [];
  let i = 0;
  for (const ban of bans) {
    i++;
    try {
      await guild.bans.remove(ban.user.id, reason.slice(0, 512));
      success.push(ban.user);
    } catch (e) {
      failed.push({ user: ban.user, error: e.message });
    }
    if (onProgress && i % 10 === 0) {
      try { await onProgress(i, bans.length); } catch {}
    }
    await new Promise(res => setTimeout(res, 350));
  }
  return { success, failed };
}

module.exports = { fetchAllBans, findRecentBans, bulkUnban };
