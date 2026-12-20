'use strict';

/**
 * transcript.js
 * Xuất lịch sử ticket dưới dạng HTML với giao diện Discord.
 */

async function generateTranscript(channel) {
  let messages;
  try {
    messages = await channel.messages.fetch({ limit: 100 });
  } catch {
    messages = new Map();
  }

  const sorted = [...messages.values()].sort(
    (a, b) => a.createdTimestamp - b.createdTimestamp
  );

  const guildName = channel.guild?.name || 'Server';
  const exportedAt = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const messageCount = sorted.length;

  let html = `<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transcript - ${channel.name}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');
        body { margin: 0; padding: 0; background-color: #36393f; color: #dcddde; font-family: 'Roboto', sans-serif; font-size: 15px; }
        .header { background-color: #202225; padding: 20px; border-bottom: 1px solid #2f3136; }
        .header h1 { margin: 0 0 10px 0; color: #ffffff; font-size: 24px; }
        .header .meta { color: #8e9297; font-size: 14px; }
        .chat-container { padding: 20px; max-width: 1000px; margin: 0 auto; }
        .message { display: flex; margin-bottom: 16px; margin-top: 16px; }
        .message.compact { margin-top: 0; margin-bottom: 4px; }
        .avatar { width: 40px; height: 40px; border-radius: 50%; margin-right: 16px; flex-shrink: 0; }
        .compact-time { width: 40px; margin-right: 16px; flex-shrink: 0; text-align: right; color: #72767d; font-size: 11px; line-height: 22px; opacity: 0; }
        .message.compact:hover .compact-time { opacity: 1; }
        .message-content { flex-grow: 1; min-width: 0; }
        .author-info { display: flex; align-items: baseline; margin-bottom: 4px; }
        .username { color: #ffffff; font-weight: 500; margin-right: 8px; font-size: 16px; }
        .bot-badge { background-color: #5865F2; color: #ffffff; font-size: 10px; font-weight: 500; padding: 1px 4px; border-radius: 3px; margin-right: 8px; position: relative; top: -1px; }
        .timestamp { color: #72767d; font-size: 12px; }
        .content { line-height: 1.4; white-space: pre-wrap; word-wrap: break-word; margin-bottom: 4px; }
        .embed { border-left: 4px solid #202225; background-color: #2f3136; border-radius: 4px; padding: 12px; margin-top: 8px; max-width: 520px; }
        .embed-title { font-weight: 700; color: #ffffff; margin-bottom: 8px; }
        .embed-description { margin-bottom: 8px; white-space: pre-wrap; word-wrap: break-word; }
        .embed-fields { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .embed-field { min-width: 100%; }
        .embed-field.inline { min-width: 45%; flex: 1; }
        .embed-field-name { font-weight: 700; color: #ffffff; margin-bottom: 4px; font-size: 14px; }
        .embed-field-value { white-space: pre-wrap; font-size: 14px; }
        .embed-footer { display: flex; align-items: center; font-size: 12px; margin-top: 8px; color: #dcddde; }
        .embed-thumbnail { float: right; max-width: 80px; max-height: 80px; margin-left: 16px; border-radius: 4px; }
        .embed-image { max-width: 100%; border-radius: 4px; margin-top: 8px; }
        .attachment { margin-top: 8px; }
        .attachment img { max-width: 400px; max-height: 400px; border-radius: 4px; }
        .attachment-link { color: #00b0f4; text-decoration: none; display: inline-block; padding: 8px; background: #2f3136; border: 1px solid #202225; border-radius: 4px; }
        .attachment-link:hover { text-decoration: underline; }
        .reactions { display: flex; flex-wrap: wrap; margin-top: 4px; gap: 4px; }
        .reaction { background-color: #2f3136; border-radius: 4px; padding: 2px 6px; font-size: 12px; display: flex; align-items: center; border: 1px solid transparent; }
        .footer { padding: 20px; text-align: center; color: #72767d; font-size: 12px; border-top: 1px solid #2f3136; }
    </style>
</head>
<body>
    <div class="header">
        <h1>#${channel.name}</h1>
        <div class="meta">Guild: ${guildName} | Exported: ${exportedAt} | Messages: ${messageCount}</div>
    </div>
    <div class="chat-container">
`;

  let lastAuthorId = null;
  let lastTimestamp = 0;

  for (const msg of sorted) {
    const ts = msg.createdTimestamp;
    const timeString = new Date(ts).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const fullTimeString = new Date(ts).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
    
    const isCompact = lastAuthorId === msg.author.id && (ts - lastTimestamp) < 300000;
    
    lastAuthorId = msg.author.id;
    lastTimestamp = ts;

    html += `<div class="message ${isCompact ? 'compact' : ''}">`;
    
    if (isCompact) {
      html += `<div class="compact-time">${timeString}</div>`;
    } else {
      const avatar = msg.author.displayAvatarURL({ size: 64 }) || 'https://cdn.discordapp.com/embed/avatars/0.png';
      html += `<img src="${avatar}" class="avatar" alt="Avatar">`;
    }

    html += `<div class="message-content">`;
    
    if (!isCompact) {
      html += `<div class="author-info">`;
      html += `<span class="username">${msg.author.username}</span>`;
      if (msg.author.bot) {
        html += `<span class="bot-badge">BOT</span>`;
      }
      html += `<span class="timestamp">${fullTimeString}</span>`;
      html += `</div>`;
    }

    if (msg.content) {
      const escapedContent = msg.content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      html += `<div class="content">${escapedContent}</div>`;
    }

    for (const e of msg.embeds) {
      const color = e.color != null ? `#${e.color.toString(16).padStart(6, '0')}` : '#202225';
      html += `<div class="embed" style="border-left-color: ${color}">`;
      
      if (e.thumbnail?.url) {
        html += `<img src="${e.thumbnail.url}" class="embed-thumbnail" alt="Thumbnail">`;
      }
      if (e.title) {
        html += `<div class="embed-title">${e.title}</div>`;
      }
      if (e.description) {
        const desc = e.description.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        html += `<div class="embed-description">${desc}</div>`;
      }
      if (e.fields && e.fields.length > 0) {
        html += `<div class="embed-fields">`;
        for (const f of e.fields) {
          html += `<div class="embed-field ${f.inline ? 'inline' : ''}">`;
          html += `<div class="embed-field-name">${f.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
          html += `<div class="embed-field-value">${f.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
          html += `</div>`;
        }
        html += `</div>`;
      }
      if (e.image?.url) {
        html += `<img src="${e.image.url}" class="embed-image" alt="Image">`;
      }
      if (e.footer?.text) {
        html += `<div class="embed-footer">${e.footer.text}</div>`;
      }
      html += `</div>`;
    }

    for (const a of [...msg.attachments.values()]) {
      html += `<div class="attachment">`;
      if (a.contentType && a.contentType.startsWith('image/')) {
        html += `<a href="${a.url}" target="_blank"><img src="${a.url}" alt="${a.name}"></a>`;
      } else {
        html += `<a href="${a.url}" class="attachment-link" target="_blank">📄 ${a.name} (${Math.round(a.size/1024)} KB)</a>`;
      }
      html += `</div>`;
    }

    const reactions = [...(msg.reactions?.cache?.values() || [])];
    if (reactions.length > 0) {
      html += `<div class="reactions">`;
      for (const r of reactions) {
        html += `<div class="reaction">${r.emoji.name} ${r.count}</div>`;
      }
      html += `</div>`;
    }

    html += `</div></div>`;
  }

  html += `
    </div>
    <div class="footer">Bản quyền thuộc về Aqua Studio & Khánh Linh</div>
</body>
</html>`;

  return Buffer.from(html, 'utf8');
}

module.exports = { generateTranscript };
