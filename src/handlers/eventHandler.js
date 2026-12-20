'use strict';
const { readdirSync, statSync } = require('fs');
const { join } = require('path');

function loadEvents(client1, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15) {
  const eventsPath = join(__dirname, '..', 'events');

  function readDir(dir) {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      if (statSync(fullPath).isDirectory()) {
        readDir(fullPath);
      } else if (entry.endsWith('.js')) {
        try {
          const event = require(fullPath);
          if (!event.name) {
            console.warn(`[EventHandler] Skipping ${fullPath}: missing name`);
            continue;
          }
          const bot2AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady', 'guildMemberAdd', 'guildMemberRemove'];
          const bot3AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady', 'guildMemberAdd', 'voiceStateUpdate'];
          const bot4AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady', 'messageDelete', 'messageUpdate'];
          const bot5AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot6AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady', 'voiceStateUpdate'];
          const bot7AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot8AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot9AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady', 'voiceStateUpdate'];
          const bot10AllowedEvents = ['messageDelete', 'messageUpdate', 'voiceStateUpdate', 'guildMemberAdd', 'guildMemberRemove', 'ready', 'clientReady', 'interactionCreate'];
          const bot11AllowedEvents = ['channelDelete', 'roleDelete', 'guildBanAdd', 'guildMemberAdd', 'interactionCreate', 'ready', 'clientReady'];

          const bot12AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot13AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot14AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];
          const bot15AllowedEvents = ['messageCreate', 'interactionCreate', 'ready', 'clientReady'];

          if (event.once) {
            client1.once(event.name, (...args) => event.execute(client1, ...args));
            if (client2 && bot2AllowedEvents.includes(event.name)) {
              client2.once(event.name, (...args) => event.execute(client2, ...args));
            }
            if (client3 && bot3AllowedEvents.includes(event.name)) {
              client3.once(event.name, (...args) => event.execute(client3, ...args));
            }
            if (client4 && bot4AllowedEvents.includes(event.name)) {
              client4.once(event.name, (...args) => event.execute(client4, ...args));
            }
            if (client5 && bot5AllowedEvents.includes(event.name)) {
              client5.once(event.name, (...args) => event.execute(client5, ...args));
            }
            if (client6 && bot6AllowedEvents.includes(event.name)) {
              client6.once(event.name, (...args) => event.execute(client6, ...args));
            }
            if (client7 && bot7AllowedEvents.includes(event.name)) {
              client7.once(event.name, (...args) => event.execute(client7, ...args));
            }
            if (client8 && bot8AllowedEvents.includes(event.name)) {
              client8.once(event.name, (...args) => event.execute(client8, ...args));
            }
            if (client9 && bot9AllowedEvents.includes(event.name)) {
              client9.once(event.name, (...args) => event.execute(client9, ...args));
            }
            if (client10 && bot10AllowedEvents.includes(event.name)) {
              client10.once(event.name, (...args) => event.execute(client10, ...args));
            }
            if (client11 && bot11AllowedEvents.includes(event.name)) {
              client11.once(event.name, (...args) => event.execute(client11, ...args));
            }
            if (client12 && bot12AllowedEvents.includes(event.name)) {
              client12.once(event.name, (...args) => event.execute(client12, ...args));
            }
            if (client13 && bot13AllowedEvents.includes(event.name)) {
              client13.once(event.name, (...args) => event.execute(client13, ...args));
            }
            if (client14 && bot14AllowedEvents.includes(event.name)) {
              client14.once(event.name, (...args) => event.execute(client14, ...args));
            }
            if (client15 && bot15AllowedEvents.includes(event.name)) {
              client15.once(event.name, (...args) => event.execute(client15, ...args));
            }
          } else {
            client1.on(event.name, (...args) => event.execute(client1, ...args));
            if (client2 && bot2AllowedEvents.includes(event.name)) {
              client2.on(event.name, (...args) => event.execute(client2, ...args));
            }
            if (client3 && bot3AllowedEvents.includes(event.name)) {
              client3.on(event.name, (...args) => event.execute(client3, ...args));
            }
            if (client4 && bot4AllowedEvents.includes(event.name)) {
              client4.on(event.name, (...args) => event.execute(client4, ...args));
            }
            if (client5 && bot5AllowedEvents.includes(event.name)) {
              client5.on(event.name, (...args) => event.execute(client5, ...args));
            }
            if (client6 && bot6AllowedEvents.includes(event.name)) {
              client6.on(event.name, (...args) => event.execute(client6, ...args));
            }
            if (client7 && bot7AllowedEvents.includes(event.name)) {
              client7.on(event.name, (...args) => event.execute(client7, ...args));
            }
            if (client8 && bot8AllowedEvents.includes(event.name)) {
              client8.on(event.name, (...args) => event.execute(client8, ...args));
            }
            if (client9 && bot9AllowedEvents.includes(event.name)) {
              client9.on(event.name, (...args) => event.execute(client9, ...args));
            }
            if (client10 && bot10AllowedEvents.includes(event.name)) {
              client10.on(event.name, (...args) => event.execute(client10, ...args));
            }
            if (client11 && bot11AllowedEvents.includes(event.name)) {
              client11.on(event.name, (...args) => event.execute(client11, ...args));
            }
            if (client12 && bot12AllowedEvents.includes(event.name)) {
              client12.on(event.name, (...args) => event.execute(client12, ...args));
            }
            if (client13 && bot13AllowedEvents.includes(event.name)) {
              client13.on(event.name, (...args) => event.execute(client13, ...args));
            }
            if (client14 && bot14AllowedEvents.includes(event.name)) {
              client14.on(event.name, (...args) => event.execute(client14, ...args));
            }
            if (client15 && bot15AllowedEvents.includes(event.name)) {
              client15.on(event.name, (...args) => event.execute(client15, ...args));
            }
          }
        } catch (err) {
          console.error(`[EventHandler] Error loading ${fullPath}:`, err.message);
        }
      }
    }
  }

  readDir(eventsPath);
  console.log('✅ Events loaded');
}

module.exports = { loadEvents };
