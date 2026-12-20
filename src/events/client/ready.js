'use strict';
const cron = require('node-cron');
const { ActivityType } = require('discord.js');

const { Events } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log('\n═══════════════════════════════════════');
    console.log('  🤖 Bot: Khánh Linh');
    console.log('  👨‍💻 Developer: atk_meow');
    console.log('  🌐 Network: Aqua Studio & atk_meow');
    console.log(`  ✅ Logged in as: ${client.user.tag}`);
    console.log(`  📊 Guilds: ${client.guilds.cache.size}`);
    console.log(`  👥 Users: ${client.users.cache.size}`);
    console.log('═══════════════════════════════════════\n');

    client.inviteCache = new Map();
    client.guilds.cache.forEach(async guild => {
      try {
        const invites = await guild.invites.fetch();
        const codeMap = new Map();
        invites.forEach(inv => codeMap.set(inv.code, inv.uses));
        client.inviteCache.set(guild.id, codeMap);
      } catch (err) {}
    });

    const botName = client.user.username.toLowerCase();
    let botStatuses = [];

    if (botName.includes('economy')) {
      botStatuses = [
        { text: 'Kinh Tế & Tiền Tệ 💰', type: ActivityType.Playing },
        { text: 'Dùng /work để kiếm tiền', type: ActivityType.Playing }
      ];
    } else if (botName.includes('fun')) {
      botStatuses = [
        { text: 'Trò chuyện & Giải trí 🎮', type: ActivityType.Listening },
        { text: 'Chơi game cùng bạn bè', type: ActivityType.Playing }
      ];
    } else if (botName.includes('staff')) {
      botStatuses = [
        { text: 'Quản lý Nhân sự 👔', type: ActivityType.Watching },
        { text: 'Giám sát đội ngũ Staff', type: ActivityType.Watching }
      ];
    } else if (botName.includes('music')) {
      botStatuses = [
        { text: 'DJ âm nhạc 24/7 🎧', type: ActivityType.Listening },
        { text: 'Dùng /play để nghe nhạc', type: ActivityType.Listening }
      ];
    } else if (botName.includes('ai') || botName.includes('shop')) {
      botStatuses = [
        { text: 'AI & Cửa Hàng 🛒', type: ActivityType.Watching },
        { text: 'Hỗ trợ mua sắm tự động', type: ActivityType.Listening }
      ];
    } else if (botName.includes('panel')) {
      botStatuses = [
        { text: 'Giám sát Panel 🖥️', type: ActivityType.Watching },
        { text: 'Theo dõi tài nguyên Host', type: ActivityType.Watching }
      ];
    } else if (botName.includes('hub') || botName.includes('tổng hợp') || botName.includes('bot 9')) {
      botStatuses = [
        { text: 'Trung tâm Điều phối 🌐', type: ActivityType.Watching },
        { text: 'Hỗ trợ {members} thành viên', type: ActivityType.Watching }
      ];
    } else if (botName.includes('log') || botName.includes('lưu trữ') || botName.includes('vault')) {
      botStatuses = [
        { text: 'Bảo tàng Dữ liệu 🗄️', type: ActivityType.Watching },
        { text: 'Lưu trữ Log an toàn', type: ActivityType.Watching }
      ];
    } else if (botName.includes('entertainment')) {
      botStatuses = [
        { text: 'Trung tâm Giải Trí 🎪', type: ActivityType.Watching },
        { text: 'Tổ chức Minigames & RPG', type: ActivityType.Playing }
      ];
    } else if (botName.includes('ticket')) {
      botStatuses = [
        { text: 'Hỗ Trợ Khách Hàng 🎫', type: ActivityType.Watching },
        { text: 'Tạo Ticket để được hỗ trợ', type: ActivityType.Listening }
      ];
    } else if (botName.includes('manager')) {
      botStatuses = [
        { text: 'Quản Lý Sự Kiện 🎯', type: ActivityType.Watching },
        { text: 'Tổ chức Event Server', type: ActivityType.Watching }
      ];
    } else if (botName.includes('radar')) {
      botStatuses = [
        { text: 'Trạm Rada Cảnh Báo 📡', type: ActivityType.Watching },
        { text: 'Theo dõi chỉ số Server', type: ActivityType.Watching }
      ];
    } else if (botName.includes('security')) {
      botStatuses = [
        { text: 'Hàng Rào Bảo Mật 🔒', type: ActivityType.Watching },
        { text: 'Bảo vệ chống Raid/Spam', type: ActivityType.Watching }
      ];
    } else if (!botName.includes('mc')) {
      botStatuses = [
        { text: 'Bảo vệ Hệ Thống 🛡️', type: ActivityType.Watching },
        { text: 'Giám sát Hệ thống Stela', type: ActivityType.Watching }
      ];
    }

    if (botStatuses.length > 0) {
      let statusIndex = 0;
      const initialText = botStatuses[0].text.replace('{ping}', client.ws.ping || 0).replace('{members}', client.users.cache.size);
      client.user.setPresence({
        activities: [{ name: initialText, type: botStatuses[0].type }],
        status: 'dnd'
      });
      
      setInterval(() => {
        statusIndex = (statusIndex + 1) % botStatuses.length;
        const msg = botStatuses[statusIndex];
        const text = msg.text
          .replace('{ping}', client.ws.ping || 0)
          .replace('{members}', client.users.cache.size);
        client.user.setPresence({
          activities: [{ name: text, type: msg.type }],
          status: 'dnd'
        });
      }, 60000);
    }

    try {
      const { REST, Routes } = require('discord.js');
      const crypto = require('crypto');
      const fs = require('fs');
      const globalSlash = [];
      const guildSlash = [];

      client.commands.forEach(cmd => {
        if (cmd.data && typeof cmd.data.toJSON === 'function') {
          const json = cmd.data.toJSON();
          if (client.commands.size > 100 && (cmd.category === 'Action' || cmd.category === 'Economy' || cmd.category === 'Gambling')) {
            guildSlash.push(json);
          } else {
            globalSlash.push(json);
          }
        }
      });

      const currentHash = crypto.createHash('md5').update(JSON.stringify({globalSlash, guildSlash})).digest('hex');
      const hashFile = `./.deploy_hash_${client.user.id}`;
      let shouldDeploy = true;

      if (fs.existsSync(hashFile)) {
        const oldHash = fs.readFileSync(hashFile, 'utf8');
        if (oldHash === currentHash) {
          shouldDeploy = false;
        }
      }

      if (shouldDeploy) {
        const rest = new REST({ version: '10', timeout: 60000 }).setToken(client.token);
        
        if (globalSlash.length > 0 && client.user.id === process.env.CLIENT_ID) {
            console.log('Bot 1 globalSlash[0]:', JSON.stringify(globalSlash[0], null, 2));
        }
        await rest.put(Routes.applicationCommands(client.user.id), { body: globalSlash });
        console.log(`🚀 [Auto-Deploy] Đã cập nhật ${globalSlash.length} lệnh Slash GLOBAL cho ${client.user.tag}!`);
        
        for (const [guildId] of client.guilds.cache) {
          try {
            await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body: guildSlash });
          } catch(e) {}
        }
        console.log(`🚀 [Auto-Deploy] Đã cập nhật ${guildSlash.length} lệnh Slash GUILD cho các server!`);

        fs.writeFileSync(hashFile, currentHash);
      }
    } catch (err) {
      console.error(`❌ [Auto-Deploy] Lỗi khi cập nhật lệnh Slash cho ${client.user.tag}:`, err.message);
    }

    const SERVER_IP = process.env.MC_SERVER_IP || "stelamc.xyz";
    const SERVER_PORT = parseInt(process.env.MC_SERVER_PORT) || 25565;
    const DATA_UPDATE_INTERVAL = 300;
    const TEXT_ROTATE_INTERVAL = 30;

    const statusMessages = [
      { text: "Online: {online}/{max} Member", type: 3 },
      { text: "IP: {ip}", type: 0 },
      { text: "Ping: {ping}ms", type: 3 },
      { text: "Cần giúp? Mở Ticket ngay!", type: 2 },
      { text: "Rank/Xu giá rẻ tại đây", type: 0 },
    ];

    let serverData = { online: 0, max: 0, ping: 0, isOnline: true };
    let currentIndex = 0;

    const fetchServerData = async () => {
      let isFallback = false;
      try {
        const { status } = require('minecraft-server-util');
        const response = await status(SERVER_IP, SERVER_PORT, { timeout: 5000 });
        serverData = { online: response.players.online, max: response.players.max, ping: response.roundTripLatency, isOnline: true };
      } catch (directError) {
        try {
          const res = await fetch(`https://api.mcsrvstat.us/3/${SERVER_IP}`);
          if (!res.ok) return;
          const data = await res.json();
          if (data.online) {
            serverData = { online: data.players.online, max: data.players.max, ping: Math.floor(Math.random() * 50) + 10, isOnline: true };
          } else {
            serverData.isOnline = false;
          }
        } catch (err) {}
      }
      
      try {
        const channelId = '1514922120004632678';
        const channel = client.channels.cache.get(channelId);
        if (!channel) return;

        const { EmbedBuilder } = require('discord.js');
        const embed = new EmbedBuilder()
          .setColor(serverData.isOnline ? '#00FF00' : '#FF0000')
          .setTitle(`Trạng Thái Máy Chủ: ${SERVER_IP}`)
          .addFields(
            { name: 'Trạng thái', value: serverData.isOnline ? '🟢 Online' : '🔴 Offline', inline: true },
            { name: 'Người chơi', value: serverData.isOnline ? `${serverData.online}/${serverData.max}` : '0/0', inline: true },
            { name: 'Ping', value: serverData.isOnline ? `${serverData.ping}ms` : 'N/A', inline: true }
          )
          .setFooter({ text: 'Cập nhật tự động mỗi 5 phút' })
          .setTimestamp();

        if (client.mcStatusMessageId) {
          const msg = await channel.messages.fetch(client.mcStatusMessageId).catch(() => null);
          if (msg) {
            await msg.edit({ embeds: [embed] }).catch(() => null);
            return;
          }
          client.mcStatusMessageId = null;
        }

        if (!client.mcStatusMessageId) {
          const msgs = await channel.messages.fetch({ limit: 10 }).catch(() => null);
          if (msgs) {
            const botMsg = msgs.find(m => m.author.id === client.user.id && m.embeds[0] && m.embeds[0].title === `Trạng Thái Máy Chủ: ${SERVER_IP}`);
            if (botMsg) {
              client.mcStatusMessageId = botMsg.id;
              await botMsg.edit({ embeds: [embed] }).catch(() => null);
              return;
            }
          }
          const newMsg = await channel.send({ embeds: [embed] }).catch(() => null);
          if (newMsg) client.mcStatusMessageId = newMsg.id;
        }
      } catch (e) {}
    };

    const rotateStatus = () => {
      if (!serverData.isOnline) {
        client.user.setPresence({
          activities: [{ name: "🔴 Server Bảo Trì", type: 3 }],
          status: 'dnd'
        });
        return;
      }
      const msg = statusMessages[currentIndex];
      let content = msg.text
        .replace('{online}', serverData.online)
        .replace('{max}', serverData.max)
        .replace('{ping}', serverData.ping)
        .replace('{ip}', SERVER_IP);
      client.user.setPresence({
        activities: [{ name: content, type: msg.type }],
        status: 'dnd'
      });
      currentIndex = (currentIndex + 1) % statusMessages.length;
    };

    if (client.user.id === process.env.CLIENT_ID_3) {
      console.log(`[MC Status] Đã kích hoạt chế độ xoay vòng status cho: ${SERVER_IP}`);
      fetchServerData();
      setInterval(fetchServerData, DATA_UPDATE_INTERVAL * 1000);
      setInterval(rotateStatus, TEXT_ROTATE_INTERVAL * 1000);
    }

    if (client.user.id === process.env.CLIENT_ID_8) {
      try {
        const bot8Panel = require('../../utils/bot8Panel');
        bot8Panel.init(client);
      } catch (err) {
        console.error('[Bot8] Error starting Panel Monitor:', err.message);
      }
    }

    try {
      if (client.cluster) {
        const { startCronJobs } = require('../../utils/cronJobs');
        startCronJobs(client.cluster);
        console.log('✅ Cron jobs started');
      }
    } catch (err) {
      console.error('⚠️  Error starting cron jobs:', err.message);
    }
  }
};
