'use strict';

const os = require('os');
const { EmbedBuilder } = require('discord.js');
const SystemMonitor = require('../models/SystemMonitor');

let scanInterval = null;

function getCpuUsage() {
  const cpus = os.cpus();
  let user = 0, nice = 0, sys = 0, idle = 0, irq = 0;
  for (let cpu in cpus) {
    user += cpus[cpu].times.user;
    nice += cpus[cpu].times.nice;
    sys += cpus[cpu].times.sys;
    irq += cpus[cpu].times.irq;
    idle += cpus[cpu].times.idle;
  }
  const total = user + nice + sys + idle + irq;
  const active = total - idle;
  return (active / total) * 100;
}

const { status } = require('minecraft-server-util');

async function pingMinecraftServer(ipString) {
  try {
    const [host, port] = ipString.split(':');
    const result = await status(host, parseInt(port) || 25565, { timeout: 5000 });
    return {
      online: true,
      ping: result.roundTripLatency,
      players: {
        online: result.players.online,
        max: result.players.max
      }
    };
  } catch (err) {
    try {
      const res = await fetch(`https://api.mcsrvstat.us/2/${ipString}`);
      const data = await res.json();
      return data;
    } catch(e) {
      return { online: false };
    }
  }
}

async function startRadar(client) {
  if (scanInterval) clearInterval(scanInterval);

  console.log('[RadarService] Bắt đầu giám sát hệ thống...');

  try {
    const existing = await SystemMonitor.findOne({ where: { guildId: '1502912907862605864' } });
    await SystemMonitor.upsert({
      guildId: '1502912907862605864',
      mcIp: '103.161.119.134:25464',
      alertChannelId: '1502912907862605864',
      pingThreshold: 200,
      isOffline: existing ? existing.isOffline : false
    });
    console.log('[RadarService] Đã cập nhật IP 103.161.119.134 vào Radar DB!');
  } catch(e) {
    console.error('[RadarService] Lỗi add Radar DB:', e);
  }

  scanInterval = setInterval(async () => {
    try {
      const monitors = await SystemMonitor.findAll();
      for (const monitor of monitors) {
        if (!monitor.mcIp || !monitor.alertChannelId) continue;
        
        const channel = client.channels.cache.get(monitor.alertChannelId);
        if (!channel) continue;

        const cpuUsage = getCpuUsage();
        const freeRam = os.freemem() / (1024 * 1024 * 1024);
        const totalRam = os.totalmem() / (1024 * 1024 * 1024);
        const ramUsagePct = ((totalRam - freeRam) / totalRam) * 100;
        const wsPing = client.ws.ping;

        let mcIssue = false;
        let mcReasons = [];
        let isDdosOrBot = false;
        
        const mcData = await pingMinecraftServer(monitor.mcIp);

        if (!mcData.online) {
          mcIssue = true;
          mcReasons.push('Máy chủ không phản hồi (Offline / Bảo trì).');
        } else {
          if (mcData.ping && mcData.ping > 800) {
            mcIssue = true;
            isDdosOrBot = true;
            mcReasons.push(`Mạng quá tải (Ping: ${mcData.ping}ms - TPS có thể đang giảm rất mạnh).`);
          }
          if (mcData.players && mcData.players.online >= 100) {
            mcIssue = true;
            isDdosOrBot = true;
            mcReasons.push(`Lượng người chơi bất thường (${mcData.players.online} players) - Dấu hiệu Bot Attack!`);
          }
        }

        const isCurrentlyOffline = mcIssue;

        if (isCurrentlyOffline && !monitor.isOffline) {
          monitor.isOffline = true;
          await monitor.save();

          let title = '🚨 CẢNH BÁO HỆ THỐNG: MÁY CHỦ MẤT KẾT NỐI';
          let desc = 'Máy chủ không phản hồi. Có thể đang bảo trì hoặc đã sập.';
          let color = '#FF4757';
          
          if (isDdosOrBot) {
              title = '💥 CẢNH BÁO: PHÁT HIỆN TẤN CÔNG (DDOS / BOT)!';
              desc = 'Máy chủ đang chịu tải cực lớn từ bên ngoài. Vui lòng kiểm tra Console ngay!';
              color = '#FF0000';
          }

          const embed = new EmbedBuilder()
            .setColor(color)
            .setTitle(title)
            .setDescription(desc)
            .setFooter({ text: 'Hệ thống chống Spam Alerts • Aqua Studio & Khánh Linh' })
            .setTimestamp();

          if (mcIssue) {
            embed.addFields({ name: 'Chi tiết sự cố', value: mcReasons.map(r => `• ${r}`).join('\n') });
          }

          await channel.send({ content: '@everyone 🚨 CẢNH BÁO HỆ THỐNG!', embeds: [embed] }).catch(() => {});
        } 
        else if (!isCurrentlyOffline && monitor.isOffline) {
          monitor.isOffline = false;
          await monitor.save();

          const embed = new EmbedBuilder()
            .setColor('#00D26A')
            .setTitle('🟢 HỆ THỐNG ĐÃ KHÔI PHỤC VÀ ỔN ĐỊNH')
            .setDescription('Máy chủ Minecraft đã trực tuyến và mượt mà trở lại!')
            .addFields(
              { name: '🖥️ Bot Host', value: `CPU: ${cpuUsage.toFixed(1)}% | RAM: ${ramUsagePct.toFixed(1)}%`, inline: true },
              { name: '📡 Bot Host Ping', value: `${wsPing}ms`, inline: true },
              { name: '⛏️ Minecraft', value: `Online (${mcData.players?.online || 0} players)`, inline: true }
            )
            .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
            .setTimestamp();

          await channel.send({ embeds: [embed] }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('[RadarService] Lỗi quét:', err);
    }
  }, 60000);
}

module.exports = { startRadar, getCpuUsage, pingMinecraftServer };
