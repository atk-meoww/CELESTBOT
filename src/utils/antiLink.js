'use strict';

/**
 * Anti-Link Utility
 * Chỉ cho phép gửi link Spotify & YouTube.
 * Mọi link khác (http/https, discord.gg, ...) đều bị chặn.
 */

const URL_REGEX = /(?:https?:\/\/|www\.)\S+|discord\.gg\/\S+/gi;

const ALLOWED_DOMAINS = [
  /^(www\.)?open\.spotify\.com/i,
  /^(www\.)?spotify\.com/i,
  /^(www\.)?youtube\.com/i,
  /^(www\.)?youtu\.be/i,
  /^(www\.)?music\.youtube\.com/i,
];

/**
 * Kiểm tra xem một URL có nằm trong whitelist không.
 * @param {string} url
 * @returns {boolean}
 */
function isAllowedUrl(url) {
  try {
    const withScheme = url.startsWith('http') ? url : `https://${url}`;
    const parsed = new URL(withScheme);
    return ALLOWED_DOMAINS.some(pattern => pattern.test(parsed.hostname));
  } catch {
    return false;
  }
}

/**
 * Kiểm tra tin nhắn có chứa link bị cấm không.
 * @param {import('discord.js').Message} message
 * @param {object} antiLinkConfig  — bản ghi từ AutomodConfig.antiLink
 * @returns {{ blocked: boolean, urls: string[] }}
 */
function checkAntiLink(message, antiLinkConfig) {
  if (!antiLinkConfig?.enabled) return { blocked: false, urls: [] };

  const content = message.content;
  const matches = content.match(URL_REGEX) || [];

  if (matches.length === 0) return { blocked: false, urls: [] };

  const blockedUrls = matches.filter(url => !isAllowedUrl(url));

  return {
    blocked: blockedUrls.length > 0,
    urls: blockedUrls,
  };
}

module.exports = { checkAntiLink };
