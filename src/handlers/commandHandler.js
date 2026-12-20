'use strict';
const { readdirSync, statSync } = require('fs');
const { join } = require('path');

function loadCommands(client1, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15) {
  const slashPath  = join(__dirname, '..', 'commands', 'slash');
  const prefixPath = join(__dirname, '..', 'commands', 'prefix');

  function readDir(dir, source) {
    let entries;
    try { entries = readdirSync(dir); } catch { return; }
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      try {
        if (statSync(fullPath).isDirectory()) {
          readDir(fullPath, source);
        } else if (entry.endsWith('.js')) {
          const command = require(fullPath);
          if (!command.name && !command.data?.name) {
            console.warn(`[CommandHandler] Skipping ${fullPath}: missing name`);
            continue;
          }
          command.name = command.name || command.data?.name;
          if (!command.category) {
            const pathParts = dir.split(require('path').sep);
            let folder = pathParts[pathParts.length - 1];
            if (folder === 'slash' || folder === 'prefix') folder = 'General';
            command.category = folder;
          }
          
          const cat = command.category.toLowerCase();
          
          const isBot2 = ['economy', 'gambling', 'action', 'ranking'].includes(cat);
          const isBot3 = ['community', 'minecraft'].includes(cat);
          const isBot4 = ['social', 'fun', 'meme', 'bot4utility', 'casino'].includes(cat);
          const isBot5 = ['staff', 'hr'].includes(cat);
          const isBot6 = ['music', 'tts'].includes(cat);
          const isBot7 = ['ai', 'shop'].includes(cat);
          const isBot8 = ['panel', 'monitor'].includes(cat);
          const isBot9 = ['hub'].includes(cat);
          const isBot10 = ['backup', 'storage'].includes(cat);
          const isBot11 = ['security'].includes(cat);
          const isBot12 = ['minigames', 'rpg', 'games'].includes(cat);
          const isBot13 = ['ticket', 'support'].includes(cat);
          const isBot14 = ['event', 'stats', 'form', 'challenge'].includes(cat);
          const isBot15 = ['system'].includes(cat);
          
          let targetClient = client1;
          let expectedBot = 1;

          if (isBot2) { targetClient = client2; expectedBot = 2; }
          else if (isBot3) { targetClient = client3; expectedBot = 3; }
          else if (isBot4) { targetClient = client4; expectedBot = 4; }
          else if (isBot5) { targetClient = client5; expectedBot = 5; }
          else if (isBot6) { targetClient = client6; expectedBot = 6; }
          else if (isBot7) { targetClient = client7; expectedBot = 7; }
          else if (isBot8) { targetClient = client8; expectedBot = 8; }
          else if (isBot9) { targetClient = client9; expectedBot = 9; }
          else if (isBot10) { targetClient = client10; expectedBot = 10; }
          else if (isBot11) { targetClient = client11; expectedBot = 11; }
          else if (isBot12) { targetClient = client12; expectedBot = 12; }
          else if (isBot13) { targetClient = client13; expectedBot = 13; }
          else if (isBot14) { targetClient = client14; expectedBot = 14; }
          else if (isBot15) { targetClient = client15; expectedBot = 15; }

          if (!targetClient) {
            console.warn(`[CommandHandler] Skipping ${command.name} - Bot ${expectedBot} is offline/missing.`);
            continue;
          }

          if (source === 'slash') {
            if (command.data?.name) targetClient.commands.set(command.data.name, command);
            else targetClient.commands.set(command.name, command);
          }

          targetClient.aliases.set(command.name.toLowerCase(), command);
          if (Array.isArray(command.aliases)) {
            for (const alias of command.aliases) {
              targetClient.aliases.set(alias.toLowerCase(), command);
            }
          }

          if (Array.isArray(command.rawTriggers)) {
            for (const trigger of command.rawTriggers) {
              targetClient.rawTriggers.set(trigger.toLowerCase(), command);
            }
          }
        }
      } catch (err) {
        console.error(`[CommandHandler] Error loading ${fullPath}:`, err.message);
      }
    }
  }

  readDir(slashPath,  'slash');
  readDir(prefixPath, 'prefix');

  try {
    const actions = require('../../config/actions.json');
    const { createActionCommand } = require('../utils/actionFactory');
    for (const [actionName, actionConfig] of Object.entries(actions)) {
      const cmds = createActionCommand(actionName, actionConfig);
      
      const targetClient = client2 ? client2 : client1;
      targetClient.commands.set(cmds.prefix.name, cmds.prefix);
      targetClient.aliases.set(cmds.prefix.name, cmds.prefix);
      targetClient.commands.set(cmds.slash.data.name, cmds.slash);
    }
    console.log(`✅ Loaded ${Object.keys(actions).length} action/emote commands`);
  } catch (err) {
    console.error(`[CommandHandler] Failed to load actions:`, err.message);
  }

  console.log(`✅ Loaded Bot 1: ${client1.commands.size} slash | Bot 2: ${client2 ? client2.commands.size : 0} slash | Bot 3: ${client3 ? client3.commands.size : 0} slash | Bot 4: ${client4 ? client4.commands.size : 0} slash | Bot 5: ${client5 ? client5.commands.size : 0} slash | Bot 6: ${client6 ? client6.commands.size : 0} slash | Bot 7: ${client7 ? client7.commands.size : 0} slash | Bot 8: ${client8 ? client8.commands.size : 0} slash`);
}

module.exports = { loadCommands };
