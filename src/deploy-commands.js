'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { REST, Routes } = require('discord.js');
const { readdirSync, statSync } = require('fs');
const path = require('path');

const commands1 = [];
const commands2 = [];
const commands3 = [];
const commands4 = [];
const commands5 = [];
const commands6 = [];
const commands7 = [];
const commands8 = [];
const commands9 = [];
const commands10 = [];
const commands11 = [];

const isBot2Category = (cat) => ['Economy', 'Gambling', 'Casino', 'Action', 'Ranking'].includes(cat);
const isBot3Category = (cat) => ['Community', 'Minecraft'].includes(cat);
const isBot4Category = (cat) => ['Social', 'Fun', 'Meme', 'Bot4Utility'].includes(cat);
const isBot5Category = (cat) => ['Staff', 'HR'].includes(cat);
const isBot6Category = (cat) => ['Music', 'TTS'].includes(cat);
const isBot7Category = (cat) => ['AI', 'Shop'].includes(cat);
const isBot8Category = (cat) => ['Panel', 'Monitor'].includes(cat);
const isBot9Category = (cat) => ['Hub'].includes(cat);
const isBot10Category = (cat) => ['Backup', 'Storage'].includes(cat);
const isBot11Category = (cat) => ['Security'].includes(cat);

function readDir(dir) {
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const fullPath = path.join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      readDir(fullPath);
    } else if (entry.endsWith('.js')) {
      try {
        const cmd = require(fullPath);
        if (cmd.data?.toJSON) {
          const json = cmd.data.toJSON();
          const cat = cmd.category;
          
          if (process.env.TOKEN_2 && isBot2Category(cat)) {
            commands2.push(json);
          } else if (process.env.TOKEN_3 && isBot3Category(cat)) {
            commands3.push(json);
          } else if (process.env.TOKEN_4 && isBot4Category(cat)) {
            commands4.push(json);
          } else if (process.env.TOKEN_5 && isBot5Category(cat)) {
            commands5.push(json);
          } else if (process.env.TOKEN_6 && isBot6Category(cat)) {
            commands6.push(json);
          } else if (process.env.TOKEN_7 && isBot7Category(cat)) {
            commands7.push(json);
          } else if (process.env.TOKEN_8 && isBot8Category(cat)) {
            commands8.push(json);
          } else if (process.env.TOKEN_9 && isBot9Category(cat)) {
            commands9.push(json);
          } else if (process.env.TOKEN_10 && isBot10Category(cat)) {
            commands10.push(json);
          } else if (process.env.TOKEN_11 && isBot11Category(cat)) {
            commands11.push(json);
          } else {
            commands1.push(json);
          }
        }
      } catch (e) {
        console.warn(`  ⚠️  Skipping ${fullPath}: ${e.message}`);
      }
    }
  }
}

const slashDir = path.join(__dirname, 'commands', 'slash');
console.log('📦 Collecting slash commands...');
readDir(slashDir);

async function deployTo(token, clientId, cmds, botName) {
  if (!token || !clientId || cmds.length === 0) return;
  const rest = new REST({ version: '10' }).setToken(token);
  try {
    console.log(`🚀 Deploying ${cmds.length} commands to ${botName}...`);
    await rest.put(Routes.applicationCommands(clientId), { body: cmds });
    console.log(`✅ ${botName} deploy success!`);
  } catch (error) {
    console.error(`❌ ${botName} deploy failed:`, error.message);
  }
}

(async () => {
  const getClientId = (token, envId) => {
    if (envId) return envId;
    if (!token) return null;
    try { return Buffer.from(token.split('.')[0], 'base64').toString(); } catch { return null; }
  };

  await deployTo(process.env.TOKEN, getClientId(process.env.TOKEN, process.env.CLIENT_ID), commands1, 'Bot 1 (System)');

  await deployTo(process.env.TOKEN_2, getClientId(process.env.TOKEN_2, process.env.CLIENT_ID_2), commands2, 'Bot 2 (Music/Econ)');
  await deployTo(process.env.TOKEN_3, getClientId(process.env.TOKEN_3, process.env.CLIENT_ID_3), commands3, 'Bot 3 (Community)');
  await deployTo(process.env.TOKEN_4, getClientId(process.env.TOKEN_4, process.env.CLIENT_ID_4), commands4, 'Bot 4 (Social/Fun)');
  await deployTo(process.env.TOKEN_5, getClientId(process.env.TOKEN_5, process.env.CLIENT_ID_5), commands5, 'Bot 5 (HR/Staff)');
  await deployTo(process.env.TOKEN_6, getClientId(process.env.TOKEN_6, process.env.CLIENT_ID_6), commands6, 'Bot 6 (Music/TTS)');
  await deployTo(process.env.TOKEN_7, getClientId(process.env.TOKEN_7, process.env.CLIENT_ID_7), commands7, 'Bot 7 (AI/Shop)');
  await deployTo(process.env.TOKEN_8, getClientId(process.env.TOKEN_8, process.env.CLIENT_ID_8), commands8, 'Bot 8 (Panel/Monitor)');
  await deployTo(process.env.TOKEN_9, getClientId(process.env.TOKEN_9, process.env.CLIENT_ID_9), commands9, 'Bot 9 (Hub)');
  await deployTo(process.env.TOKEN_10, getClientId(process.env.TOKEN_10, process.env.CLIENT_ID_10), commands10, 'Bot 10 (Backup/Storage)');
  await deployTo(process.env.TOKEN_11, getClientId(process.env.TOKEN_11, process.env.CLIENT_ID_11), commands11, 'Bot 11 (Security)');
  
  console.log('🎉 Deploy complete!');
})();
