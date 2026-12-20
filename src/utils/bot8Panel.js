'use strict';
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { EmbedBuilder, WebhookClient } = require('discord.js');

function bot8Log(msg, isError = false) {
  const ts = new Date().toLocaleString('vi-VN');
  const line = `[${ts}] ${isError ? 'ERROR: ' : ''}${msg}\n`;
  try { fs.appendFileSync(path.join(__dirname, '..', '..', 'config', 'bot8_console.log'), line); } catch {}
}

const PANEL_WS_CONFIG = {
  API_URL: process.env.BOT8_API_URL || '',
  API_KEY: process.env.BOT8_API_KEY || '',
  CHANNEL_ID: process.env.BOT8_CHANNEL_ID || '',
  WEBHOOK_URL: process.env.BOT8_WEBHOOK_URL || '',
  UNBAN_ROLE_ID: process.env.BOT8_UNBAN_ROLE_ID || '',
  ALLOWED_USER_IDS: (process.env.BOT8_ALLOWED_USERS || '').split(',').filter(Boolean),
  CHECK_INTERVAL: parseInt(process.env.BOT8_CHECK_INTERVAL) || 600000
};

let ws = null;
let latestStats = null;
let statusMessage = null;
let lastRamWarning = 0;
let isUpdating = false;

const MESSAGE_ID_FILE = path.join(__dirname, '..', '..', 'config', 'bot8_msgid.txt');
const WHITELIST_FILE = path.join(__dirname, '..', '..', 'config', 'bot8_whitelist.json');
const LOG_FILE = path.join(__dirname, '..', '..', 'config', 'bot8_logs.json');

let webhookClient = null;
if (PANEL_WS_CONFIG.WEBHOOK_URL) {
  try { webhookClient = new WebhookClient({ url: PANEL_WS_CONFIG.WEBHOOK_URL }); } catch {}
}

let whitelist = [];
if (fs.existsSync(WHITELIST_FILE)) {
  try { whitelist = JSON.parse(fs.readFileSync(WHITELIST_FILE, 'utf8')); } catch { whitelist = []; }
}
function saveWhitelist() {
  try { fs.writeFileSync(WHITELIST_FILE, JSON.stringify(whitelist, null, 2), 'utf8'); } catch {}
}

function saveCommandLog(user, command, type = 'send') {
  try {
    let logs = [];
    if (fs.existsSync(LOG_FILE)) logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
    logs.push({ timestamp: new Date().toISOString(), user: { id: user.id, tag: user.tag, username: user.username }, command, type });

    if (logs.length > 500) logs = logs.slice(-500);
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2), 'utf8');
  } catch {}
}

async function getWebSocketToken() {
  try {
    const cloudscraper = require('cloudscraper');
    const response = await cloudscraper({
      method: 'GET', url: PANEL_WS_CONFIG.API_URL,
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': `Bearer ${PANEL_WS_CONFIG.API_KEY}` },
      json: true
    });
    return response.data;
  } catch (e) { bot8Log('Token error: ' + e.message, true); return null; }
}

let isConnecting = false;
let reconnectTimeout = null;

function connectWebSocket() {
  if (!PANEL_WS_CONFIG.API_URL || !PANEL_WS_CONFIG.API_KEY) {
    bot8Log('Chưa cấu hình API_URL/API_KEY, bỏ qua WebSocket.');
    return;
  }
  
  if (isConnecting) return;
  isConnecting = true;

  getWebSocketToken().then(wsData => {
    isConnecting = false;
    if (!wsData) { 
      clearTimeout(reconnectTimeout);
      reconnectTimeout = setTimeout(connectWebSocket, 30000); 
      return; 
    }
    
    const panelOrigin = new URL(PANEL_WS_CONFIG.API_URL).origin;
    const currentWs = new WebSocket(wsData.socket, { headers: { 'Origin': panelOrigin } });
    ws = currentWs;
    
    currentWs.on('open', () => { 
      bot8Log('✅ Connected'); 
      currentWs.send(JSON.stringify({ event: 'auth', args: [wsData.token] })); 
    });
    
    currentWs.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.event === 'jwt error') { 
          bot8Log('JWT Error - Requesting new token...');
          currentWs.close(); 
          return; 
        }
        if (msg.event === 'token expiring') {
          getWebSocketToken().then(newData => {
            if (newData) currentWs.send(JSON.stringify({ event: 'auth', args: [newData.token] }));
          });
        }
        if (msg.event === 'stats') { latestStats = JSON.parse(msg.args[0]); }
      } catch {}
    });
    
    currentWs.on('close', () => { 
      bot8Log('❌ Closed, reconnecting in 10s...'); 
      clearTimeout(reconnectTimeout);
      reconnectTimeout = setTimeout(connectWebSocket, 10000); 
    });
    
    currentWs.on('error', (e) => { 
      bot8Log('Error: ' + e.message, true); 
    });
  });
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024, sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function createEmbed() {
  if (!latestStats) {
    return new EmbedBuilder().setTitle('📊 Server Status Report').setColor(0xff9900).setDescription('⏳ Đang chờ dữ liệu từ server...').setTimestamp().setFooter({ text: 'CelestSMP Panel Monitor' });
  }
  const memGB = latestStats.memory_bytes / (1024 ** 3);
  const memLimitGB = latestStats.memory_limit_bytes / (1024 ** 3);
  const memPct = ((latestStats.memory_bytes / latestStats.memory_limit_bytes) * 100).toFixed(1);
  const isRunning = latestStats.state === 'running';
  return new EmbedBuilder()
    .setTitle('📊 Server Status Report')
    .setColor(isRunning ? 0x00ff00 : 0xff0000)
    .addFields(
      { name: '🟢 Status', value: `\`${latestStats.state.toUpperCase()}\``, inline: true },
      { name: '💻 CPU', value: `\`${latestStats.cpu_absolute.toFixed(2)}%\``, inline: true },
      { name: '\u200B', value: '\u200B', inline: true },
      { name: '🧠 RAM', value: `\`${memGB.toFixed(2)} GB\` / \`${memLimitGB.toFixed(2)} GB\` (${memPct}%)`, inline: false },
      { name: '💾 Disk', value: `\`${formatBytes(latestStats.disk_bytes)}\``, inline: true },
      { name: '📥 RX', value: `\`${formatBytes(latestStats.network.rx_bytes)}\``, inline: true },
      { name: '📤 TX', value: `\`${formatBytes(latestStats.network.tx_bytes)}\``, inline: true }
    )
    .setTimestamp().setFooter({ text: 'CelestSMP Panel Monitor • Auto-update mỗi 5 phút' });
}

async function updateReport(client) {
  if (isUpdating) return;
  isUpdating = true;
  try {
    const channel = client.channels.cache.get(PANEL_WS_CONFIG.CHANNEL_ID);
    if (!channel) return;
    const embed = createEmbed();

    if (!statusMessage) {
      if (fs.existsSync(MESSAGE_ID_FILE)) {
        try {
          const msgId = fs.readFileSync(MESSAGE_ID_FILE, 'utf8').trim();
          if (msgId) statusMessage = await channel.messages.fetch(msgId);
        } catch { 
          if (fs.existsSync(MESSAGE_ID_FILE)) fs.unlinkSync(MESSAGE_ID_FILE); 
        }
      }
    }

    if (statusMessage) {
      await statusMessage.edit({ embeds: [embed] }).catch((err) => {
        if (err.code === 10008) {
          statusMessage = null;
          if (fs.existsSync(MESSAGE_ID_FILE)) fs.unlinkSync(MESSAGE_ID_FILE);
        }
      });
    } else {
      try {
        statusMessage = await channel.send({ embeds: [embed] });
        fs.writeFileSync(MESSAGE_ID_FILE, statusMessage.id, 'utf8');
      } catch { /* Nếu không gửi được, bỏ qua */ }
    }

    if (latestStats) {
      const memGB = latestStats.memory_bytes / (1024 ** 3);
      if (memGB > 28 && (Date.now() - lastRamWarning) > 30 * 60 * 1000) {
        channel.send(`⚠️ **Server RAM sắp đầy!** @everyone\n🧠 RAM hiện tại: \`${memGB.toFixed(2)} GB\``).catch(() => {});
        lastRamWarning = Date.now();
      }
    }
  } catch (e) {
    if (e.code === 10008) { statusMessage = null; if (fs.existsSync(MESSAGE_ID_FILE)) fs.unlinkSync(MESSAGE_ID_FILE); }
  } finally {
    isUpdating = false;
  }
}

function init(client) {
  connectWebSocket();
  setTimeout(() => updateReport(client), 10000);
  setInterval(() => updateReport(client), PANEL_WS_CONFIG.CHECK_INTERVAL);
  bot8Log('✅ Panel Monitor đã khởi động!');
}

async function handle(message, client) {
  const content = message.content.trim();
  if (!content.startsWith('st.')) return false;

  const isAllowed = PANEL_WS_CONFIG.ALLOWED_USER_IDS.includes(message.author.id);
  const isWL = whitelist.includes(message.author.id);

  if (content === 'st.menu') {
    const embed = new EmbedBuilder()
      .setTitle('📋 CelestSMP Panel — Menu Lệnh')
      .setColor(0x5865f2)
      .addFields(
        { name: '📊 st.status', value: 'Xem thông số server ngay lập tức\n*Quyền: Admin*' },
        { name: '⌨️ st.send {lệnh}', value: 'Gửi lệnh console tới server\n*Quyền: Admin + Whitelist*' },
        { name: '🔓 st.unban {tên}', value: 'Unban người chơi\n*Quyền: Admin + Role Unban*' },
        { name: '📝 st.whitelist', value: '`add/remove/list [UserID]` — Quản lý whitelist\n*Quyền: Admin*' },
        { name: '🔄 st.khoidong', value: 'Khởi động lại server\n*Quyền: Owner*' }
      )
      .setFooter({ text: 'CelestSMP Panel Monitor' }).setTimestamp();
    await message.channel.send({ embeds: [embed] });
    return true;
  }

  if (content === 'st.status') {
    if (!isAllowed) { const r = await message.reply('❌ Bạn không có quyền!'); setTimeout(() => { message.delete().catch(() => {}); r.delete().catch(() => {}); }, 3000); return true; }
    await message.delete().catch(() => {});
    await message.channel.send({ embeds: [createEmbed()] });
    return true;
  }

  if (content.startsWith('st.send ')) {
    if (!isAllowed && !isWL) { const r = await message.reply('❌ Bạn không có quyền!'); setTimeout(() => { message.delete().catch(() => {}); r.delete().catch(() => {}); }, 3000); return true; }
    const cmd = content.slice(8).trim();
    if (!cmd) { await message.reply('❌ Vui lòng nhập lệnh! Ví dụ: `st.send say Hello`'); return true; }

    const blocked = ['lp', 'luckperms', 'pex', 'permissions', 'stop', 'restart', 'reload', 'shutdown', 'whitelist', 'pardon', 'pardon-ip', 'give', 'gm', 'execute', 'function', 'setblock', 'fill', 'clear', 'difficulty', 'worldedit', 'we', '//', 'fastasyncworldedit'];
    const cmdLower = cmd.toLowerCase().trim();
    if (blocked.some(b => cmdLower === b || cmdLower.startsWith(b + ' '))) { await message.reply('🚫 Lệnh này bị chặn vì lý do bảo mật!'); return true; }
    if (!ws || ws.readyState !== WebSocket.OPEN) { await message.reply('❌ WebSocket chưa kết nối!'); return true; }

    ws.send(JSON.stringify({ event: 'send command', args: [cmd] }));
    await message.channel.send(`✅ Đã gửi lệnh: \`${cmd}\``);
    saveCommandLog(message.author, cmd, 'send');
    if (webhookClient) webhookClient.send({ content: `📤 **Command Log**\n👤 ${message.author.tag} (${message.author.id})\n⌨️ \`${cmd}\`\n⏰ <t:${Math.floor(Date.now() / 1000)}:F>` }).catch(() => {});
    return true;
  }

  if (content === 'st.khoidong') {
    if (message.author.id !== '1264908798003253314') { const r = await message.reply('❌ Chỉ Owner mới có quyền!'); setTimeout(() => { message.delete().catch(() => {}); r.delete().catch(() => {}); }, 3000); return true; }
    if (!ws || ws.readyState !== WebSocket.OPEN) { await message.reply('❌ WebSocket chưa kết nối!'); return true; }
    ws.send(JSON.stringify({ event: 'set state', args: ['restart'] }));
    await message.channel.send('🔄 Đang khởi động lại server...');
    saveCommandLog(message.author, 'restart server', 'restart');
    if (webhookClient) webhookClient.send({ content: `🔄 **Server Restart**\n👤 ${message.author.tag} (${message.author.id})\n⏰ <t:${Math.floor(Date.now() / 1000)}:F>` }).catch(() => {});
    return true;
  }

  if (content.startsWith('st.whitelist ')) {
    if (!isAllowed) { const r = await message.reply('❌ Chỉ Admin mới quản lý whitelist!'); setTimeout(() => { message.delete().catch(() => {}); r.delete().catch(() => {}); }, 3000); return true; }
    const args = content.slice(13).trim().split(' ');
    const action = args[0]?.toLowerCase();
    const userId = args[1]?.replace(/[<@!>]/g, '');

    if (action === 'add') {
      if (!userId) { await message.reply('❌ Nhập UserID! VD: `st.whitelist add 123456789`'); return true; }
      if (whitelist.includes(userId)) { await message.reply('⚠️ User đã có trong whitelist!'); return true; }
      whitelist.push(userId); saveWhitelist();
      await message.reply(`✅ Đã thêm <@${userId}> vào whitelist!`);
    } else if (action === 'remove') {
      if (!userId) { await message.reply('❌ Nhập UserID! VD: `st.whitelist remove 123456789`'); return true; }
      const idx = whitelist.indexOf(userId);
      if (idx === -1) { await message.reply('⚠️ User không có trong whitelist!'); return true; }
      whitelist.splice(idx, 1); saveWhitelist();
      await message.reply(`✅ Đã xóa <@${userId}> khỏi whitelist!`);
    } else if (action === 'list') {
      if (whitelist.length === 0) { await message.reply('📋 Whitelist đang trống!'); return true; }
      await message.reply(`📋 **Whitelist** (${whitelist.length}):\n${whitelist.map(id => `• <@${id}> (${id})`).join('\n')}`);
    } else {
      await message.reply('❌ Cú pháp: `st.whitelist add/remove/list [UserID]`');
    }
    return true;
  }

  if (content.startsWith('st.unban ')) {
    const hasRole = message.member?.roles.cache.has(PANEL_WS_CONFIG.UNBAN_ROLE_ID);
    if (!isAllowed && !hasRole) { const r = await message.reply('❌ Bạn không có quyền!'); setTimeout(() => { message.delete().catch(() => {}); r.delete().catch(() => {}); }, 3000); return true; }
    const player = content.slice(9).trim();
    if (!player) { await message.reply('❌ Nhập tên! VD: `st.unban TenNguoiChoi`'); return true; }
    if (!ws || ws.readyState !== WebSocket.OPEN) { await message.reply('❌ WebSocket chưa kết nối!'); return true; }
    ws.send(JSON.stringify({ event: 'send command', args: [`unban ${player}`] }));
    await message.channel.send(`✅ Đã unban: \`${player}\``);
    saveCommandLog(message.author, `unban ${player}`, 'unban');
    if (webhookClient) webhookClient.send({ content: `🔓 **Unban**\n👤 ${message.author.tag}\n🎮 \`${player}\`\n⏰ <t:${Math.floor(Date.now() / 1000)}:F>` }).catch(() => {});
    return true;
  }

  return false;
}

function getStats() { return latestStats; }
function getWsState() { return ws ? ws.readyState : 3; }
function sendConsoleCommand(cmd) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return false;
  const blocked = ['pex', 'permissions', 'stop', 'restart', 'reload', 'shutdown', 'whitelist', 'pardon', 'pardon-ip', 'give', 'gm', 'execute', 'function', 'setblock', 'fill', 'clear', 'difficulty', 'worldedit', 'we', '//', 'fastasyncworldedit'];
  const cmdLower = cmd.toLowerCase().trim();
  if (blocked.some(b => cmdLower === b || cmdLower.startsWith(b + ' '))) return 'blocked';
  ws.send(JSON.stringify({ event: 'send command', args: [cmd] }));
  return true;
}
function restartServer() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return false;
  ws.send(JSON.stringify({ event: 'set state', args: ['restart'] }));
  return true;
}
function getWhitelist() { return whitelist; }
function addToWhitelist(userId) {
  if (whitelist.includes(userId)) return false;
  whitelist.push(userId); saveWhitelist(); return true;
}
function removeFromWhitelist(userId) {
  const idx = whitelist.indexOf(userId);
  if (idx === -1) return false;
  whitelist.splice(idx, 1); saveWhitelist(); return true;
}
function getLogs(limit = 50) {
  try {
    if (!fs.existsSync(LOG_FILE)) return [];
    const logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
    return logs.slice(-limit).reverse();
  } catch { return []; }
}

module.exports = { init, handle, getStats, getWsState, sendConsoleCommand, restartServer, getWhitelist, addToWhitelist, removeFromWhitelist, getLogs, saveCommandLog };
