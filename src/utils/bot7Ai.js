'use strict';
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const Groq = require('groq-sdk');
const Economy = require('../models/Economy');

let groqClient = null;
if (process.env.GROQ_API_KEY) {
  groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

let isAiChatOpen = false;

function isMod(userId) {
  try {
    const staffFile = path.join(__dirname, '..', '..', 'config', 'stela_staff.json');
    if (!fs.existsSync(staffFile)) return false;
    const staff = JSON.parse(fs.readFileSync(staffFile, 'utf8'));
    return staff.admins.includes(userId) || staff.moderators.includes(userId);
  } catch (e) { return false; }
}

function updateStaff(role, action, userId) {
  const staffFile = path.join(__dirname, '..', '..', 'config', 'stela_staff.json');
  let data = { admins: [], moderators: [] };
  if (fs.existsSync(staffFile)) data = JSON.parse(fs.readFileSync(staffFile, 'utf8'));
  
  if (action === 'add') {
    if (!data[role].includes(userId)) data[role].push(userId);
  } else {
    data[role] = data[role].filter(id => id !== userId);
  }
  fs.writeFileSync(staffFile, JSON.stringify(data, null, 2));
}

async function handle(message, client) {
  const content = message.content.trim();
  const args = content.split(/\s+/);
  const cmd = args[0].toLowerCase();

  if (cmd === '>addadmin' || cmd === '>removeadmin' || cmd === '>addmod' || cmd === '>removemod') {
    const target = message.mentions.users.first();
    if (!target) {
      await message.reply('❌ Tag người muốn thêm/xóa!');
      return true;
    }
    const isSuper = message.member.permissions.has('Administrator');
    if (!isSuper) {
      await message.reply('❌ Chỉ Server Owner / Administrator mới có quyền sửa Staff!');
      return true;
    }

    if (cmd === '>addadmin') updateStaff('admins', 'add', target.id);
    if (cmd === '>removeadmin') updateStaff('admins', 'remove', target.id);
    if (cmd === '>addmod') updateStaff('moderators', 'add', target.id);
    if (cmd === '>removemod') updateStaff('moderators', 'remove', target.id);
    
    await message.reply(`✅ Đã cập nhật quyền hạn cho ${target}!`);
    return true;
  }

  if (cmd === '>close' || cmd === '>open') {
    if (!isMod(message.author.id) && !message.member.permissions.has('Administrator')) {
      await message.reply('❌ Bạn không có quyền!');
      return true;
    }
    isAiChatOpen = (cmd === '>open');
    await message.reply(isAiChatOpen ? '✅ Đã BẬT tính năng chat AI.' : '🛑 Đã TẮT tính năng chat AI.');
    return true;
  }

  if (isAiChatOpen && groqClient) {
    const promptPath = path.join(__dirname, '..', '..', 'config', 'stela_prompt.txt');
    let systemPrompt = "Bạn là Stela AI - Hỗ trợ Minecraft Server CelestSMP. Trả lời ngắn gọn, thân thiện.";
    if (fs.existsSync(promptPath)) systemPrompt = fs.readFileSync(promptPath, 'utf8');

    if (!client.groqCooldowns) client.groqCooldowns = new Map();
    if (client.groqCooldowns.has(message.author.id)) {
      const exp = client.groqCooldowns.get(message.author.id) + 3000;
      if (Date.now() < exp) return true;
    }
    client.groqCooldowns.set(message.author.id, Date.now());

    message.channel.sendTyping().catch(() => {});
    
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: content }
        ],
        model: 'llama3-8b-8192',
        temperature: 0.8,
        max_tokens: 150
      });
      const reply = response.choices[0]?.message?.content || "Mình đang bận tí, xíu chat sau nghen.";
      await message.reply(reply);
    } catch (e) {

    }
    return true;
  }

  return false;
}

module.exports = { handle };
