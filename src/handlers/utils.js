'use strict';
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

function getId(idOrObj) {
  if (typeof idOrObj === 'object' && idOrObj !== null) {
    if (idOrObj.user) return idOrObj.user.id;
    if (idOrObj.author) return idOrObj.author.id;
    return idOrObj.id || String(idOrObj);
  }
  return String(idOrObj);
}

function isOwner(idOrObj) {
  return process.env.OWNER_ID === getId(idOrObj);
}

function isAdmin(idOrObj) {
  const id = getId(idOrObj);
  const cfg = (() => { try { return require('../../config/config.json'); } catch { return {}; } })();
  return isOwner(id) || (Array.isArray(cfg.adminIDs) && cfg.adminIDs.includes(id));
}

function isMod(id, member) {
  if (isAdmin(id)) return true;
  if (!member) return false;
  return member.permissions.has(PermissionFlagsBits.ManageMessages);
}

async function getMember(guild, input) {
  if (!input) return null;
  const match = String(input).match(/^<@!?(\d+)>$/);
  const userId = match ? match[1] : String(input).replace(/\D/g, '');
  if (!userId) return null;
  try { return await guild.members.fetch(userId); } catch { return null; }
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return '0s';
  const s = Math.floor((ms / 1000) % 60);
  const m = Math.floor((ms / 60000) % 60);
  const h = Math.floor((ms / 3600000) % 24);
  const d = Math.floor(ms / 86400000);
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (s) parts.push(`${s}s`);
  return parts.join(' ') || '0s';
}

function createEmbed(options = {}) {
  const embed = new EmbedBuilder()
    .setColor(options.color || 0x7B2FBE)
    .setFooter({ text: options.footer || 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
    .setTimestamp();
  if (options.title) embed.setTitle(options.title);
  if (options.description) embed.setDescription(options.description);
  if (options.thumbnail) embed.setThumbnail(options.thumbnail);
  if (options.fields) embed.addFields(options.fields);
  return embed;
}

async function sendLog(client, embed) {
  const logChannelId = process.env.STAFF_LOG_CHANNEL;
  if (!logChannelId) return;
  const channel = client.channels.cache.get(logChannelId);
  if (channel?.isTextBased()) {
    await channel.send({ embeds: [embed] }).catch(() => {});
  }
}

function loadConfig() {
  try {
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, '../../config/config.json');
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (err) {
    return { adminIDs: [] };
  }
}

function addAdminConfig(id) {
  const fs = require('fs');
  const path = require('path');
  const configPath = path.join(__dirname, '../../config/config.json');
  const cfg = loadConfig();
  if (!cfg.adminIDs) cfg.adminIDs = [];
  if (!cfg.adminIDs.includes(String(id))) {
    cfg.adminIDs.push(String(id));
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2), 'utf8');
  }
}

function removeAdminConfig(id) {
  const fs = require('fs');
  const path = require('path');
  const configPath = path.join(__dirname, '../../config/config.json');
  const cfg = loadConfig();
  if (!cfg.adminIDs) cfg.adminIDs = [];
  const index = cfg.adminIDs.indexOf(String(id));
  if (index !== -1) {
    cfg.adminIDs.splice(index, 1);
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2), 'utf8');
  }
}

async function resolveTargetAndArgs(message, args) {
    let target = null;
    let argsOffset = 0;

    if (args[0]) {
        target = await getMember(message.guild, args[0]);
        if (target) {
            argsOffset = 1;
        }
    }

    if (!target && message.reference) {
        try {
            const refMsg = await message.channel.messages.fetch(message.reference.messageId);
            target = await message.guild.members.fetch(refMsg.author.id);
        } catch {}
    }

    return { target, argsOffset };
}

const { parseDuration } = require('../utils/parseDuration');

module.exports = { isOwner, isAdmin, isMod, getMember, formatDuration, createEmbed, sendLog, loadConfig, addAdminConfig, removeAdminConfig, parseDuration, resolveTargetAndArgs };
