'use strict';
const cron = require('node-cron');
const { Op }       = require('sequelize');
const { EmbedBuilder } = require('discord.js');

let cronStarted = false;

function startCronJobs(cluster) {
  if (cronStarted) return;
  cronStarted = true;

  const { client1, client2, client3 } = cluster;
  const client = client1;

  cron.schedule('*/2 * * * *', async () => {
    try {
      const ModLog = require('../models/ModLog');
      const now    = new Date();
      const expired = await ModLog.findAll({
        where: {
          active:    true,
          expiresAt: { [Op.lt]: now },
          action:    { [Op.in]: ['TEMPBAN', 'TEMPMUTE'] }
        }
      });

      for (const log of expired) {
        try {
          const guild = client.guilds.cache.get(log.guildId);
          if (!guild) continue;

          if (log.action === 'TEMPBAN') {
            await guild.bans.remove(log.userId, 'Tempban expired').catch(() => {});
          } else if (log.action === 'TEMPMUTE') {
            const member = await guild.members.fetch(log.userId).catch(() => null);
            if (member) await member.timeout(null, 'Tempmute expired').catch(() => {});
          }
          await log.update({ active: false });
        } catch (err) {
          console.error('[Cron] Error expiring log:', err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] tempban/tempmute check error:', err.message);
    }
  });

  cron.schedule('*/5 * * * *', async () => {
    try {
      const Ticket = require('../models/Ticket');
      const { closeTicket } = require('./ticketManager');
      const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);

      const staleTickets = await Ticket.findAll({
        where: { status: { [Op.in]: ['open', 'pending'] }, lastActivity: { [Op.lt]: cutoff } }
      });

      for (const ticket of staleTickets) {
        try {
          const guild = client.guilds.cache.get(ticket.guildId);
          if (!guild) continue;
          const channel = guild.channels.cache.get(ticket.channelId);
          if (!channel) {
            await ticket.update({ status: 'closed', closedAt: new Date() });
            continue;
          }
          await closeTicket(channel, client.user, client, ticket);
        } catch (err) {
          console.error('[Cron] Ticket auto-close error:', err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] ticket check error:', err.message);
    }
  });

  cron.schedule('*/10 * * * *', async () => {
    try {
      const GuildConfig = require('../models/GuildConfig');
      const { getLatestTikTokVideo } = require('./tiktokPoller');

      const guilds = await GuildConfig.findAll({
        where: {
          tiktokUsername: { [Op.not]: null },
          tiktokChannel:  { [Op.not]: null }
        }
      });

      for (const gc of guilds) {
        try {
          const latest = await getLatestTikTokVideo(gc.tiktokUsername);
          if (!latest || latest === gc.lastTiktokVideo) continue;

          const notifyClient = client3 || client1;
          const notifyCh = notifyClient.channels.cache.get(gc.tiktokChannel);
          if (!notifyCh) continue;

          const rolePing = gc.tiktokRole ? `<@&${gc.tiktokRole}> ` : '';
          await notifyCh.send({
            content: `${rolePing}🎵 **@${gc.tiktokUsername}** vừa đăng video mới!\n${latest}`,
            embeds: [new EmbedBuilder()
              .setColor('#010101')
              .setTitle(`🎵 TikTok mới từ @${gc.tiktokUsername}`)
              .setURL(latest)
              .setDescription('Xem video mới nhất ngay!')
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
          }).catch(() => {});

          await gc.update({ lastTiktokVideo: latest });
        } catch {}
      }
    } catch (err) {
      console.error('[Cron] TikTok poll error:', err.message);
    }
  });

  const mcStatusMessages = new Map();

  async function updateMcStatus() {
    try {
      const GuildConfig = require('../models/GuildConfig');
      const { status: mcStatus } = require('minecraft-server-util');
      const ip   = process.env.MC_SERVER_IP   || 'stelamc.xyz';
      const port = parseInt(process.env.MC_SERVER_PORT || '25565');

      const guilds = await GuildConfig.findAll({
        where: { mcAlertChannel: { [Op.not]: null } }
      });

      for (const gc of guilds) {
        try {
          const alertClient = client3 || client1;
          const alertCh = alertClient.channels.cache.get(gc.mcAlertChannel);
          if (!alertCh) continue;

          let serverOnline = false;
          let playerCount = 0;
          let maxPlayers = 0;
          let ping = 0;

          try {
            const response = await mcStatus(ip, port, { timeout: 5000 });
            serverOnline = true;
            playerCount = response.players.online;
            maxPlayers = response.players.max;
            ping = response.roundTripLatency;
          } catch {
            try {
              const axios = require('axios');
              const res = await axios.get(`https://api.mcsrvstat.us/3/${ip}`, { timeout: 5000 });
              if (res.data.online) {
                serverOnline = true;
                playerCount = res.data.players?.online || 0;
                maxPlayers = res.data.players?.max || 0;
                ping = 0;
              }
            } catch {}
          }

          const now = new Date();
          const timeStr = now.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

          const embed = new EmbedBuilder()
            .setColor(serverOnline ? '#00D26A' : '#FF4757')
            .setTitle(serverOnline ? '🟢 Server Minecraft Online!' : '🔴 Server Minecraft Offline!')
            .setDescription(serverOnline
              ? `Server **${ip}:${port}** đang hoạt động bình thường.`
              : `Server **${ip}:${port}** không phản hồi!`)
            .addFields(
              { name: '👥 Người chơi', value: serverOnline ? `${playerCount}/${maxPlayers}` : '0/0', inline: true },
              { name: '📡 Ping', value: serverOnline ? `${ping}ms` : 'N/A', inline: true },
              { name: '🕐 Cập nhật', value: timeStr, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'Cập nhật tự động mỗi 5 phút • Bản quyền thuộc về Aqua Studio & Khánh Linh' });

          const cachedMsgId = mcStatusMessages.get(gc.guildId);

          if (cachedMsgId) {
            const oldMsg = await alertCh.messages.fetch(cachedMsgId).catch(() => null);
            if (oldMsg) {
              await oldMsg.edit({ embeds: [embed] }).catch(() => {});
            } else {
              const newMsg = await alertCh.send({ embeds: [embed] }).catch(() => null);
              if (newMsg) mcStatusMessages.set(gc.guildId, newMsg.id);
            }
          } else {
            const msgs = await alertCh.messages.fetch({ limit: 15 }).catch(() => null);
            let found = false;
            if (msgs) {
              const botMsg = msgs.find(m => m.author.id === alertClient.user.id && m.embeds.length > 0 &&
                (m.embeds[0].title?.includes('Server Minecraft') || false));
              if (botMsg) {
                mcStatusMessages.set(gc.guildId, botMsg.id);
                await botMsg.edit({ embeds: [embed] }).catch(() => {});
                found = true;
              }
            }
            if (!found) {
              const newMsg = await alertCh.send({ embeds: [embed] }).catch(() => null);
              if (newMsg) mcStatusMessages.set(gc.guildId, newMsg.id);
            }
          }

          const currentStatus = serverOnline ? 'online' : 'offline';
          if (currentStatus !== gc.mcLastStatus) {
            await gc.update({ mcLastStatus: currentStatus });
          }
        } catch {}
      }
    } catch (err) {
      console.error('[Cron] MC monitor error:', err.message);
    }
  }

  setTimeout(() => updateMcStatus(), 10_000);
  cron.schedule('*/5 * * * *', updateMcStatus);

  cron.schedule('*/5 * * * *', async () => {
    try {
      const Giveaway = require('../models/Giveaway');
      const now = new Date();
      const ended = await Giveaway.findAll({
        where: { ended: false, endsAt: { [Op.lt]: now } }
      });

      for (const gw of ended) {
        try {
          const allClients = Object.values(cluster).filter(c => c);
          let gwClient, guild, channel, msg;
          
          for (const c of allClients) {
            guild = c.guilds.cache.get(gw.guildId);
            if (guild) {
              try {
                channel = await guild.channels.fetch(gw.channelId);
                if (channel) {
                  msg = await channel.messages.fetch(gw.messageId);
                  if (msg) {
                    gwClient = c;
                    break;
                  }
                }
              } catch (e) {}
            }
          }

          if (!channel) { await gw.update({ ended: true }); continue; }

          const participants = gw.participants || [];
          let winners = [];
          if (participants.length > 0) {
            const shuffled = [...participants].sort(() => Math.random() - 0.5);
            winners = shuffled.slice(0, Math.min(gw.winnerCount, shuffled.length));
          }

          await gw.update({ ended: true, winners });

          const winnerMentions = winners.length
            ? winners.map(w => `<@${w}>`).join(', ')
            : 'Không có người tham gia';

          if (msg) {
            const oldEmbed = EmbedBuilder.from(msg.embeds[0]);
            oldEmbed.setTitle('🎉 GIVEAWAY ĐÃ KẾT THÚC!');
            oldEmbed.setDescription(`**Giải thưởng:** ${gw.prize}\n\n**Người thắng:** ${winnerMentions}`);
            await msg.edit({ embeds: [oldEmbed], components: [] }).catch(() => {});
          }

          await channel.send({
            embeds: [new EmbedBuilder()
              .setColor('#F9CA24')
              .setTitle('🎉 Giveaway Kết Thúc!')
              .setDescription(`**Giải thưởng:** ${gw.prize}\n**Người thắng:** ${winnerMentions}`)
              .addFields({ name: '👥 Tham gia', value: `${participants.length} người`, inline: true })
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
              .setTimestamp()]
          }).catch(() => {});
        } catch (err) {
          console.error('[Cron] Giveaway end error:', err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] Giveaway check error:', err.message);
    }
  });

  cron.schedule('0 */12 * * *', async () => {
    try {
      const { createBackup, pruneOldBackups } = require('./backupService');
      for (const [, guild] of client.guilds.cache) {
        try {
          await createBackup(guild, { label: `Định kỳ — ${new Date().toLocaleString('vi-VN')}`, type: 'scheduled', createdBy: 'system' });
          await pruneOldBackups(guild.id, 10);
        } catch (err) {
          console.error(`[Cron] Scheduled backup error (${guild.id}):`, err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] Scheduled backup job error:', err.message);
    }
  });

  cron.schedule('*/10 * * * *', async () => {
    try {
      const ServerStats = require('../models/ServerStats');
      const allStats = await ServerStats.findAll();
      for (const stat of allStats) {
        const guild = client.guilds.cache.get(stat.guildId);
        if (!guild) continue;
        try {
          const memberCount = guild.memberCount;
          const botCount = guild.members.cache.filter(m => m.user.bot).size;
          const boosterCount = guild.premiumSubscriptionCount || 0;
          const channelCount = guild.channels.cache.size;

          const mCh = guild.channels.cache.get(stat.memberChId);
          if (mCh && mCh.name !== `👥 Thành viên: ${memberCount}`) await mCh.setName(`👥 Thành viên: ${memberCount}`).catch(() => {});

          const bCh = guild.channels.cache.get(stat.botChId);
          if (bCh && bCh.name !== `🤖 Bot: ${botCount}`) await bCh.setName(`🤖 Bot: ${botCount}`).catch(() => {});

          const bsCh = guild.channels.cache.get(stat.boosterChId);
          if (bsCh && bsCh.name !== `🚀 Booster: ${boosterCount}`) await bsCh.setName(`🚀 Booster: ${boosterCount}`).catch(() => {});

          const cCh = guild.channels.cache.get(stat.channelChId);
          if (cCh && cCh.name !== `📢 Kênh: ${channelCount}`) await cCh.setName(`📢 Kênh: ${channelCount}`).catch(() => {});
        } catch (err) {
          console.error(`[Cron] Stats error for ${guild.id}:`, err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] Server Stats update error:', err.message);
    }
  });

  cron.schedule('*/2 * * * *', async () => {
    try {
      const Reminders = require('../models/Reminders');
      const now = new Date();
      const dueReminders = await Reminders.findAll({
        where: { remindAt: { [Op.lte]: now } }
      });

      for (const reminder of dueReminders) {
        try {
          const user = await client.users.fetch(reminder.userId).catch(() => null);
          if (user) {
            const embed = new EmbedBuilder()
              .setColor('#f1c40f')
              .setTitle('⏰ Nhắc nhở của bạn')
              .setDescription(reminder.content)
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
              .setTimestamp();
            await user.send({ embeds: [embed] }).catch(() => {});
          }
          await reminder.destroy();
        } catch (err) {
          console.error('[Cron] Reminder error:', err.message);
        }
      }
    } catch (err) {
      console.error('[Cron] Reminder check error:', err.message);
    }
  });

  console.log('⏰ Cron jobs started: tempban/tempmute, ticket, TikTok, MC monitor, giveaway, server backup, server stats, reminders');
}

module.exports = { startCronJobs };
