'use strict';
const router = require('express').Router();

const GuildConfig   = require('../../src/models/GuildConfig');
const AutomodConfig = require('../../src/models/AutomodConfig');
const ModLog        = require('../../src/models/ModLog');
const Warn          = require('../../src/models/Warn');
const Economy       = require('../../src/models/Economy');
const Level         = require('../../src/models/Level');
const Ticket        = require('../../src/models/Ticket');
const Autoresponder = require('../../src/models/Autoresponder');
const Giveaway      = require('../../src/models/Giveaway');
const Suggestion    = require('../../src/models/Suggestion');
const Blacklist     = require('../../src/models/Blacklist');
const { Op }        = require('sequelize');

const getClient = (req) => {
  if (!router._client) return null;
  const guildId = req?.params?.id || req?.body?.guildId;
  if (!guildId) return router._client;
  
  if (router._client.guilds.cache.has(guildId)) return router._client;
  const cluster = router._client.cluster;
  if (cluster) {
    for (const key in cluster) {
      if (cluster[key] && cluster[key].guilds.cache.has(guildId)) return cluster[key];
    }
  }
  return router._client;
};

router.use('/guild/:id', async (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    try {
      const DashboardLog = require('../../src/models/DashboardLog');
      const parts = req.path.split('/').filter(Boolean);
      const moduleName = parts[0] || 'GENERAL';
      await DashboardLog.create({
        guildId: req.params.id,
        adminId: req.user ? req.user.id : 'system',
        action: req.method + (parts.length ? ' /' + parts.join('/') : ''),
        module: moduleName.toUpperCase(),
        data: req.body,
        ip: req.ip || ''
      });
    } catch (e) { console.error('Dashboard log err:', e); }
  }
  next();
});

router.get('/stats', async (req, res) => {
  try {
    const client      = getClient(req);
    const totalGuilds = client?.guilds.cache.size || 0;
    const totalUsers  = client ? client.guilds.cache.reduce((a, g) => a + g.memberCount, 0) : 0;
    const uptime      = client ? Math.floor((client.uptime || 0) / 1000) : 0;
    const ping        = client?.ws.ping || 0;
    const [totalWarns, totalTickets, openTickets, totalEco, totalLevels] = await Promise.all([
      Warn.count({ where: { active: true } }),
      Ticket.count(),
      Ticket.count({ where: { status: 'open' } }),
      Economy.count(),
      Level.count()
    ]);
    res.json({ totalGuilds, totalUsers, uptime, ping, totalWarns, totalTickets, openTickets, totalEco, totalLevels });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/power', async (req, res) => {
  const { action } = req.body;
  const client = getClient(req);
  if (!client) return res.status(500).json({ error: 'Client not ready' });
  
  if (action === 'restart') {
    res.json({ success: true, message: 'Restarting Discord connection...' });
    setTimeout(async () => {
      try {
        console.log('[Power] Destroying client...');
        client.destroy();
        console.log('[Power] Reconnecting...');
        await client.login(process.env.TOKEN);
        console.log('[Power] Reconnected!');
      } catch (e) {
        console.error('[Power] Restart failed:', e);
      }
    }, 1000);
  } else if (action === 'stop') {
    res.json({ success: true, message: 'Stopping Node.js process...' });
    setTimeout(() => {
      console.log('[Power] Process killed by Dashboard');
      process.exit(1); 
    }, 1000);
  } else if (action === 'start') {
    res.json({ success: true, message: 'Bot is already running.' });
  } else {
    res.status(400).json({ error: 'Invalid action' });
  }
});

router.get('/guilds', (req, res) => {
  const client     = getClient(req);
  const botGuilds  = client ? [...client.guilds.cache.values()] : [];

  if (req.user.id === process.env.OWNER_ID || req.user.username === 'nguyenkhanhlinh') {
    const all = botGuilds.map(guild => ({
      id:   guild.id,
      name: guild.name,
      icon: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png` : null,
      memberCount: guild.memberCount || 0
    }));
    return res.json(all);
  }

  const userGuilds = req.user.guilds || [];
  const mutual = userGuilds
    .filter(g => {
      const perms = BigInt(g.permissions || 0);
      return botGuilds.some(bg => bg.id === g.id) && (perms & BigInt(0x20)) === BigInt(0x20);
    })
    .map(g => {
      const guild = client?.guilds.cache.get(g.id);
      return {
        id:   g.id,
        name: g.name,
        icon: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png` : null,
        memberCount: guild?.memberCount || 0
      };
    });
  res.json(mutual);
});

router.get('/guild/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client  = getClient(req);
    const guild   = client?.guilds.cache.get(id);
    if (!guild) return res.status(404).json({ error: 'Guild not in bot cache' });

    const gc = await GuildConfig.findOne({ where: { guildId: id } });
    const am = await AutomodConfig.findOne({ where: { guildId: id } });
    
    const configData = gc ? gc.toJSON() : {};
    if (am) {
      configData.badwords = am.badwords || [];
      const antiSpam = typeof am.antiSpam === 'object' ? am.antiSpam : (JSON.parse(am.antiSpam || '{}') || {});
      configData.antiSpam = antiSpam.enabled || false;
      configData.automod = configData.badwords.length > 0 || configData.antiSpam;
    }

    const [warns, tickets, openTickets, modlogs, suggestions, giveaways] = await Promise.all([
      Warn.count({ where: { guildId: id, active: true } }),
      Ticket.count({ where: { guildId: id } }),
      Ticket.count({ where: { guildId: id, status: 'open' } }),
      ModLog.count({ where: { guildId: id } }),
      Suggestion.count({ where: { guildId: id } }),
      Giveaway.count({ where: { guildId: id } })
    ]);

    res.json({
      id:          guild.id,
      name:        guild.name,
      icon:        guild.iconURL({ dynamic: true }),
      memberCount: guild.memberCount,
      roleCount:   guild.roles.cache.size,
      channelCount: guild.channels.cache.size,
      warns, tickets, openTickets, modlogs, suggestions, giveaways,
      config: configData
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/config', async (req, res) => {
  try {
    const gc = await GuildConfig.findOne({ where: { guildId: req.params.id } });
    const am = await AutomodConfig.findOne({ where: { guildId: req.params.id } });
    
    const configData = gc ? gc.toJSON() : {};
    if (am) {
      configData.badwords = am.badwords || [];
      const antiSpam = typeof am.antiSpam === 'object' ? am.antiSpam : (JSON.parse(am.antiSpam || '{}') || {});
      configData.antiSpam = antiSpam.enabled || false;
      configData.automod = configData.badwords.length > 0 || configData.antiSpam;
    }
    res.json(configData);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/config', async (req, res) => {
  try {
    const { id } = req.params;
    const GC_ALLOWED = ['prefix','logChannel','welcomeChannel','welcomeMsg','leaveChannel','leaveMsg','welcomeBg',
                     'levelEnabled','levelChannel','suggestionChannel','ticketCategory',
                     'memberRole','muteRole','tiktokUsername','tiktokChannel','tiktokRole',
                     'mcAlertChannel','tempVoiceCategory','tempVoiceJoinChannel','warnEscalation','reactionRoles'];
    const gcData = {};
    for (const k of GC_ALLOWED) if (req.body[k] !== undefined) gcData[k] = req.body[k];

    const [gc] = await GuildConfig.findOrCreate({ where: { guildId: id }, defaults: { guildId: id, prefix: '!' } });
    if (Object.keys(gcData).length > 0) await gc.update(gcData);

    const [am] = await AutomodConfig.findOrCreate({ where: { guildId: id }, defaults: { guildId: id } });
    const amData = {};
    if (req.body.badwords !== undefined) amData.badwords = req.body.badwords;
    if (req.body.antiSpam !== undefined) {
      const antiSpamConf = typeof am.antiSpam === 'object' ? am.antiSpam : (JSON.parse(am.antiSpam || '{}') || {});
      antiSpamConf.enabled = !!req.body.antiSpam;
      amData.antiSpam = antiSpamConf;
    }
    
    if (Object.keys(amData).length > 0) await am.update(amData);

    const configData = gc.toJSON();
    configData.badwords = am.badwords || [];
    const antiSpam = typeof am.antiSpam === 'object' ? am.antiSpam : (JSON.parse(am.antiSpam || '{}') || {});
    configData.antiSpam = antiSpam.enabled || false;
    configData.automod = configData.badwords.length > 0 || configData.antiSpam;

    res.json({ success: true, config: configData });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/modlogs', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const action = req.query.action || null;
    const where  = { guildId: req.params.id };
    if (action) where.action = action;

    const { count, rows } = await ModLog.findAndCountAll({
      where, order: [['createdAt','DESC']], limit, offset: (page-1)*limit
    });
    res.json({ total: count, page, pages: Math.ceil(count/limit), data: rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/warns', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const { count, rows } = await Warn.findAndCountAll({
      where: { guildId: req.params.id, active: true },
      order: [['createdAt','DESC']], limit, offset: (page-1)*limit
    });
    res.json({ total: count, page, pages: Math.ceil(count/limit), data: rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/guild/:id/warns/:warnId', async (req, res) => {
  try {
    const w = await Warn.findOne({ where: { id: req.params.warnId, guildId: req.params.id } });
    if (!w) return res.status(404).json({ error: 'Warn not found' });
    await w.update({ active: false });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/economy', async (req, res) => {
  try {
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const rows = await Economy.findAll({
      where: { guildId: req.params.id },
      order: [['balance','DESC']], limit
    });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/levels', async (req, res) => {
  try {
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const rows = await Level.findAll({
      where: { guildId: req.params.id },
      order: [['level','DESC'],['xp','DESC']], limit
    });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/tickets', async (req, res) => {
  try {
    const where = { guildId: req.params.id };
    if (req.query.status) where.status = req.query.status;
    const rows = await Ticket.findAll({ where, order: [['createdAt','DESC']], limit: 50 });
    
    const client = router._client;
    const guild = client?.guilds.cache.get(req.params.id);
    
    const data = rows.map(t => {
      let username = t.userId;
      let channelName = t.channelId;
      if (guild) {
        const member = guild.members.cache.get(t.userId);
        if (member) username = member.user.username;
        const channel = guild.channels.cache.get(t.channelId);
        if (channel) {
          channelName = '#' + channel.name;
        } else {
          channelName = '(Kênh đã xoá)';
        }
      }
      return { ...t.toJSON(), username, channelName };
    });
    
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/guild/:id/tickets/:ticketId', async (req, res) => {
  try {
    const t = await Ticket.findOne({ where: { id: req.params.ticketId, guildId: req.params.id } });
    if (!t) return res.status(404).json({ error: 'Not found' });
    await t.update({ status: req.body.status });
    
    if (req.body.status === 'closed') {
      const client = router._client;
      const guild = client?.guilds.cache.get(req.params.id);
      if (guild && t.channelId) {
        const channel = guild.channels.cache.get(t.channelId);
        if (channel) await channel.delete('Closed via Dashboard').catch(() => null);
      }
    }
    
    res.json(t);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/autoresponders', async (req, res) => {
  try {
    const rows = await Autoresponder.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']] });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/autoresponders', async (req, res) => {
  try {
    const { trigger, response } = req.body;
    if (!trigger || !response) return res.status(400).json({ error: 'trigger and response required' });
    const ar = await Autoresponder.create({
      guildId: req.params.id, trigger: trigger.toLowerCase().trim(),
      response, createdBy: req.user.id
    });
    res.json(ar);
  } catch (e) {
    if (e.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ error: 'Trigger already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/guild/:id/autoresponders/:arId', async (req, res) => {
  try {
    const ar = await Autoresponder.findOne({ where: { id: req.params.arId, guildId: req.params.id } });
    if (!ar) return res.status(404).json({ error: 'Not found' });
    await ar.destroy();
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/giveaways', async (req, res) => {
  try {
    const rows = await Giveaway.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']], limit: 30 });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/giveaways/:gwId/reroll', async (req, res) => {
  try {
    const gw = await Giveaway.findOne({ where: { id: req.params.gwId, guildId: req.params.id, ended: true } });
    if (!gw) return res.status(404).json({ error: 'Ended giveaway not found' });
    const participants = gw.participants || [];
    if (!participants.length) return res.status(400).json({ error: 'No participants' });
    const winner = participants[Math.floor(Math.random() * participants.length)];
    const client = getClient(req);
    const guild  = client?.guilds.cache.get(req.params.id);
    const ch     = guild?.channels.cache.get(gw.channelId);
    if (ch) await ch.send(`🎉 Reroll! Người thắng mới: <@${winner}>! (${gw.prize})`);
    res.json({ success: true, winner });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/suggestions', async (req, res) => {
  try {
    const where = { guildId: req.params.id };
    if (req.query.status) where.status = req.query.status;
    const rows = await Suggestion.findAll({ where, order: [['createdAt','DESC']], limit: 50 });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/guild/:id/suggestions/:sId', async (req, res) => {
  try {
    const s = await Suggestion.findOne({ where: { id: req.params.sId, guildId: req.params.id } });
    if (!s) return res.status(404).json({ error: 'Not found' });
    await s.update({ status: req.body.status });
    if (s.messageId && s.channelId) {
      const client = getClient(req);
      const guild  = client?.guilds.cache.get(req.params.id);
      const ch     = guild?.channels.cache.get(s.channelId);
      if (ch) {
        const msg = await ch.messages.fetch(s.messageId).catch(() => null);
        if (msg) {
          const { EmbedBuilder } = require('discord.js');
          const colors = { APPROVED: '#22c55e', REJECTED: '#ef4444', PENDING: '#f59e0b' };
          const e = EmbedBuilder.from(msg.embeds[0] || new EmbedBuilder())
            .setColor(colors[req.body.status] || '#7B2FBE')
            .setFields(...(msg.embeds[0]?.fields || []));
          await msg.edit({ embeds: [e], components: [] });
        }
      }
    }
    res.json(s);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/blacklist', async (req, res) => {
  try {
    const rows = await Blacklist.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']] });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/blacklist', async (req, res) => {
  try {
    const { userId, reason } = req.body;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });
    const bl = await Blacklist.create({ guildId: req.params.id, userId, reason: reason || 'No reason', addedBy: req.user.id });
    
    const client = router._client;
    const guild = client?.guilds.cache.get(req.params.id);
    if (guild) {
      await guild.members.ban(userId, { reason: `Blacklisted: ${reason || 'No reason'}` }).catch(() => null);
    }
    
    res.json(bl);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/guild/:id/blacklist/:uid', async (req, res) => {
  try {
    await Blacklist.destroy({ where: { guildId: req.params.id, userId: req.params.uid } });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/channels', (req, res) => {
  const guild = getClient(req)?.guilds.cache.get(req.params.id);
  if (!guild) return res.status(404).json({ error: 'Guild not found' });
  const channels = guild.channels.cache
    .filter(c => [0, 2, 4].includes(c.type))
    .map(c => ({ id: c.id, name: c.name, type: c.type }))
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json(channels);
});

router.get('/guild/:id/roles', (req, res) => {
  const guild = getClient(req)?.guilds.cache.get(req.params.id);
  if (!guild) return res.status(404).json({ error: 'Guild not found' });
  const roles = guild.roles.cache
    .filter(r => r.id !== guild.id && !r.managed)
    .map(r => ({ id: r.id, name: r.name, color: r.hexColor, position: r.position }))
    .sort((a, b) => b.position - a.position);
  res.json(roles);
});

router.post('/guild/:id/announce', async (req, res) => {
  try {
    const { channelId, message, embedMode, title, color } = req.body;
    if (!channelId || !message) return res.status(400).json({ error: 'channelId and message required' });

    const client  = getClient(req);
    const guild   = client?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    const channel = guild.channels.cache.get(channelId);
    if (!channel) return res.status(404).json({ error: 'Channel not found' });

    if (embedMode) {
      const { EmbedBuilder } = require('discord.js');
      const embed = new EmbedBuilder()
        .setDescription(message)
        .setColor(color || '#7B2FBE')
        .setTimestamp()
        .setFooter({ text: `Gửi bởi ${req.user.username} • Khánh Linh` });
      if (title) embed.setTitle(title);
      await channel.send({ embeds: [embed] });
    } else {
      await channel.send(message);
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/economy/:userId/add', async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || isNaN(amount)) return res.status(400).json({ error: 'amount required' });
    const [doc] = await Economy.findOrCreate({ where: { guildId: req.params.id, userId: req.params.userId }, defaults: { balance: 0, bank: 0 } });
    await doc.update({ balance: doc.balance + parseInt(amount) });
    res.json({ success: true, balance: doc.balance });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/economy/:userId/reset', async (req, res) => {
  try {
    const doc = await Economy.findOne({ where: { guildId: req.params.id, userId: req.params.userId } });
    if (doc) await doc.update({ balance: 0, bank: 0 });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/members', async (req, res) => {
  try {
    const q     = (req.query.q || '').toLowerCase();
    const guild = getClient(req)?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });

    let members = [...guild.members.cache.values()];
    if (q) members = members.filter(m => m.user.username.toLowerCase().includes(q) || m.id.includes(q));

    res.json(members.slice(0, 30).map(m => ({
      id:          m.id,
      username:    m.user.username,
      discriminator: m.user.discriminator,
      avatar:      m.user.displayAvatarURL(),
      roles:       m.roles.cache.filter(r => r.id !== guild.id).map(r => ({ id: r.id, name: r.name, color: r.hexColor })),
      joinedAt:    m.joinedAt,
      bot:         m.user.bot
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/debts', async (req, res) => {
  try {
    const Debt = require('../../src/models/Debt');
    const rows = await Debt.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']] });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/guild/:id/debts/:dId/pay', async (req, res) => {
  try {
    const Debt = require('../../src/models/Debt');
    const debt = await Debt.findOne({ where: { id: req.params.dId, guildId: req.params.id } });
    if (!debt) return res.status(404).json({ error: 'Not found' });
    await debt.update({ isPaid: true });
    res.json(debt);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/backups', async (req, res) => {
  try {
    const ServerBackup = require('../../src/models/ServerBackup');
    const rows = await ServerBackup.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']] });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/backups', async (req, res) => {
  try {
    const { createBackup } = require('../../src/utils/backupService');
    const client = getClient(req);
    const guild = client?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found in cache' });
    const backupId = await createBackup(guild, { label: 'Manual from Dashboard', type: 'manual', createdBy: req.user.id });
    res.json({ success: true, backupId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/backups/:backupId/download', async (req, res) => {
  try {
    const ServerBackup = require('../../src/models/ServerBackup');
    const backup = await ServerBackup.findOne({ where: { id: req.params.backupId, guildId: req.params.id } });
    if (!backup) return res.status(404).json({ error: 'Backup not found' });
    
    res.setHeader('Content-disposition', `attachment; filename=backup-${backup.guildId}-${backup.id}.json`);
    res.setHeader('Content-type', 'application/json');
    res.send(backup.data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/template/apply', async (req, res) => {
  try {
    const templateData = req.body;
    console.log(`[TEMPLATE] Tries to apply template to ${req.params.id}. Roles: ${templateData.roles?.length}, Channels: ${templateData.channels?.length}`);
    if (!templateData || !templateData.roles || !templateData.channels) {
      return res.status(400).json({ error: 'Invalid template file' });
    }
    const client = getClient(req);
    const guild = client?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    
    const { applyTemplate } = require('../../src/utils/backupService');
    const result = await applyTemplate(guild, templateData, { actorTag: req.user?.username || 'Dashboard' });
    console.log(`[TEMPLATE] Apply result:`, result);
    res.json({ success: true, result });
  } catch (e) { 
    console.error(`[TEMPLATE] Fatal error:`, e);
    res.status(500).json({ error: e.message }); 
  }
});

router.get('/guild/:id/audit', async (req, res) => {
  try {
    const DashboardLog = require('../../src/models/DashboardLog');
    const rows = await DashboardLog.findAll({ where: { guildId: req.params.id }, order: [['createdAt','DESC']], limit: 50 });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/members/:uid/ban', async (req, res) => {
  try {
    const guild = getClient(req)?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    const { reason } = req.body;
    await guild.bans.create(req.params.uid, { reason: reason || 'Banned from dashboard' });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/members/:uid/kick', async (req, res) => {
  try {
    const guild = getClient(req)?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    const member = await guild.members.fetch(req.params.uid).catch(()=>null);
    if (!member) return res.status(404).json({ error: 'Member not found' });
    const { reason } = req.body;
    await member.kick(reason || 'Kicked from dashboard');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/members/:uid/mute', async (req, res) => {
  try {
    const guild = getClient(req)?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    const member = await guild.members.fetch(req.params.uid).catch(()=>null);
    if (!member) return res.status(404).json({ error: 'Member not found' });
    const { durationMs, reason } = req.body;
    await member.timeout(durationMs || 3600000, reason || 'Muted from dashboard');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/reaction-roles', async (req, res) => {
  try {
    const ReactionRole = require('../../src/models/ReactionRole');
    const rows = await ReactionRole.findAll({ where: { guildId: req.params.id } });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/reaction-roles', async (req, res) => {
  try {
    const ReactionRole = require('../../src/models/ReactionRole');
    const { messageId, emoji, roleId } = req.body;
    if (!messageId || !emoji || !roleId) return res.status(400).json({ error: 'Missing parameters' });
    const rr = await ReactionRole.create({ guildId: req.params.id, messageId, emoji, roleId });
    res.json(rr);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/guild/:id/reaction-roles/:rrId', async (req, res) => {
  try {
    const ReactionRole = require('../../src/models/ReactionRole');
    await ReactionRole.destroy({ where: { id: req.params.rrId, guildId: req.params.id } });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/console', async (req, res) => {
  try {
    const { command, channelId } = req.body;
    if (!command) return res.status(400).json({ error: 'Command required' });
    const client = getClient(req);
    const guild = client?.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: 'Guild not found' });
    
    let targetChannel = null;
    if (channelId) {
      targetChannel = guild.channels.cache.get(channelId);
    } else {
      targetChannel = guild.channels.cache.find(c => c.name.includes('log') || c.name.includes('console'));
    }

    if (targetChannel) {
      const sentMessage = await targetChannel.send(command);
      sentMessage._isConsoleCommand = true;
      client.emit('messageCreate', sentMessage);
      res.json({ success: true, message: 'Command executed' });
    } else {
      res.status(400).json({ error: 'Channel not found or not specified' });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/guild/:id/music', async (req, res) => {
  try {
    const client = getClient(req);
    const client6 = client?.cluster?.get('client6');
    if (!client6) return res.json({ playing: null, queue: [], voice: null });
    
    const guild = client6.guilds.cache.get(req.params.id);
    if (!guild) return res.json({ playing: null, queue: [], voice: null });
    
    const distube = client6.distube || client.distube;
    const queue = distube?.getQueue(guild);
    if (!queue) return res.json({ playing: null, queue: [], voice: null });
    
    const current = queue.songs[0];
    const voiceChannel = queue.voiceChannel;
    res.json({
      playing: current ? { name: current.name, url: current.url, duration: current.formattedDuration, thumbnail: current.thumbnail, currentTime: queue.currentTime, seekable: current.duration } : null,
      queue: queue.songs.slice(1).map((s, i) => ({ index: i+1, name: s.name, duration: s.formattedDuration, url: s.url })),
      voice: voiceChannel ? { name: voiceChannel.name, members: voiceChannel.members.filter(m => !m.user.bot).size } : null,
      volume: queue.volume,
      paused: queue.paused
    });
  } catch (e) { res.json({ playing: null, queue: [], voice: null }); }
});

router.post('/guild/:id/music/:action', async (req, res) => {
  try {
    const client = getClient(req);
    const client6 = client?.cluster?.get('client6');
    if (!client6) return res.status(400).json({ error: 'Bot Music chưa sẵn sàng' });
    const distube = client6.distube || client.distube;
    const guild = client6.guilds.cache.get(req.params.id);
    const queue = distube?.getQueue(guild);
    if (!queue) return res.status(400).json({ error: 'Không có nhạc đang phát' });
    
    switch (req.params.action) {
      case 'skip': await distube.skip(guild); break;
      case 'stop': await distube.stop(guild); break;
      case 'pause': queue.paused ? distube.resume(guild) : distube.pause(guild); break;
      case 'volume': if (req.body.volume != null) distube.setVolume(guild, req.body.volume); break;
      default: return res.status(400).json({ error: 'Invalid action' });
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/shop/pending', async (req, res) => {
  try {
    const pendingFile = require('path').join(__dirname, '..', '..', 'config', 'stela_pending.json');
    const fs = require('fs');
    const pending = fs.existsSync(pendingFile) ? JSON.parse(fs.readFileSync(pendingFile, 'utf8')) : [];
    res.json(pending);
  } catch { res.json([]); }
});

router.post('/guild/:id/shop/:action/:orderId', async (req, res) => {
  try {
    const fs = require('fs');
    const pendingFile = require('path').join(__dirname, '..', '..', 'config', 'stela_pending.json');
    let pending = fs.existsSync(pendingFile) ? JSON.parse(fs.readFileSync(pendingFile, 'utf8')) : [];
    const idx = pending.findIndex(p => p.orderId === req.params.orderId);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    const order = pending[idx];
    
    if (req.params.action === 'approve') {
      const rate = parseInt(process.env.RATE) || 1000;
      const coins = Math.floor(order.amount / rate);
      const Economy = require('../../src/models/Economy');
      let eco = await Economy.findOne({ where: { userId: order.userId, guildId: req.params.id } });
      if (!eco) eco = await Economy.create({ userId: order.userId, guildId: req.params.id, balance: coins, bank: 0 });
      else await eco.increment('balance', { by: coins });
      pending.splice(idx, 1);
      fs.writeFileSync(pendingFile, JSON.stringify(pending, null, 2));
      res.json({ success: true, coins });
    } else if (req.params.action === 'deny') {
      pending.splice(idx, 1);
      fs.writeFileSync(pendingFile, JSON.stringify(pending, null, 2));
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid action' });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/shop/ai-config', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const promptFile = path.join(__dirname, '..', '..', 'config', 'stela_prompt.txt');
    const staffFile = path.join(__dirname, '..', '..', 'config', 'stela_staff.json');
    const prompt = fs.existsSync(promptFile) ? fs.readFileSync(promptFile, 'utf8') : '';
    const staff = fs.existsSync(staffFile) ? JSON.parse(fs.readFileSync(staffFile, 'utf8')) : { admins: [], moderators: [] };
    res.json({ prompt, staff });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/shop/ai-config', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    if (req.body.prompt !== undefined) {
      fs.writeFileSync(path.join(__dirname, '..', '..', 'config', 'stela_prompt.txt'), req.body.prompt, 'utf8');
    }
    if (req.body.staff) {
      fs.writeFileSync(path.join(__dirname, '..', '..', 'config', 'stela_staff.json'), JSON.stringify(req.body.staff, null, 2), 'utf8');
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/shop/economy-top', async (req, res) => {
  try {
    const Economy = require('../../src/models/Economy');
    const rows = await Economy.findAll({ where: { guildId: req.params.id }, order: [['balance', 'DESC']], limit: 50 });
    const total = await Economy.sum('balance', { where: { guildId: req.params.id } });
    res.json({ leaderboard: rows, totalCirculating: total || 0 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/panel/stats', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    const WebSocket = require('ws');
    res.json({ stats: bot8.getStats(), wsState: bot8.getWsState(), wsConnected: bot8.getWsState() === WebSocket.OPEN });
  } catch (e) { res.json({ stats: null, wsConnected: false }); }
});

router.post('/guild/:id/panel/command', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    const { command } = req.body;
    if (!command) return res.status(400).json({ error: 'Thiếu lệnh' });
    const result = bot8.sendConsoleCommand(command);
    if (result === 'blocked') return res.status(403).json({ error: 'Lệnh này bị chặn vì lý do bảo mật!' });
    if (result === false) return res.status(503).json({ error: 'WebSocket chưa kết nối!' });
    bot8.saveCommandLog({ id: req.user?.id || 'dashboard', tag: req.user?.username || 'Dashboard', username: req.user?.username || 'Dashboard' }, command, 'dashboard');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/guild/:id/panel/restart', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    const result = bot8.restartServer();
    if (!result) return res.status(503).json({ error: 'WebSocket chưa kết nối!' });
    bot8.saveCommandLog({ id: req.user?.id || 'dashboard', tag: req.user?.username || 'Dashboard', username: req.user?.username || 'Dashboard' }, 'restart server', 'dashboard-restart');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/panel/whitelist', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    res.json(bot8.getWhitelist());
  } catch { res.json([]); }
});

router.post('/guild/:id/panel/whitelist', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'Thiếu userId' });
    const ok = bot8.addToWhitelist(userId);
    res.json({ success: ok, message: ok ? 'Đã thêm' : 'Đã tồn tại' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/guild/:id/panel/whitelist/:userId', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    const ok = bot8.removeFromWhitelist(req.params.userId);
    res.json({ success: ok });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/guild/:id/panel/logs', async (req, res) => {
  try {
    const bot8 = require('../../src/utils/bot8Panel');
    res.json(bot8.getLogs(parseInt(req.query.limit) || 50));
  } catch { res.json([]); }
});

module.exports = router;

router.post('/system/restart', async (req, res) => {
  if (!req.user || (req.user.id !== process.env.OWNER_ID && req.user.username !== 'nguyenkhanhlinh')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json({ success: true, message: 'Restarting...' });
  setTimeout(() => process.exit(1), 1000);
});

router.post('/system/shutdown', async (req, res) => {
  if (!req.user || (req.user.id !== process.env.OWNER_ID && req.user.username !== 'nguyenkhanhlinh')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json({ success: true, message: 'Shutting down...' });
  setTimeout(() => process.exit(0), 1000);
});


const DB_MODELS = {
  GuildConfig, AutomodConfig, ModLog, Warn, Economy, Level,
  Ticket, Autoresponder, Giveaway, Suggestion, Blacklist
};

try { DB_MODELS.WordChain = require('../../src/models/WordChain'); } catch {}
try { DB_MODELS.Marriage = require('../../src/models/Marriage'); } catch {}
try { DB_MODELS.Debt = require('../../src/models/Debt'); } catch {}
try { DB_MODELS.DashboardLog = require('../../src/models/DashboardLog'); } catch {}
try { DB_MODELS.ServerBackup = require('../../src/models/ServerBackup'); } catch {}
try { DB_MODELS.ServerStats = require('../../src/models/ServerStats'); } catch {}
try { DB_MODELS.ReactionRole = require('../../src/models/ReactionRole'); } catch {}
try { DB_MODELS.TrapChannel = require('../../src/models/TrapChannel'); } catch {}
try { DB_MODELS.TrapLog = require('../../src/models/TrapLog'); } catch {}

function isDbAdmin(req) {
  return req.user && (req.user.id === process.env.OWNER_ID || req.user.username === 'nguyenkhanhlinh');
}

router.get('/database/tables', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const tables = [];
    for (const [name, model] of Object.entries(DB_MODELS)) {
      if (!model || !model.count) continue;
      const count = await model.count().catch(() => 0);
      const attrs = model.rawAttributes ? Object.keys(model.rawAttributes) : [];
      tables.push({ name, tableName: model.tableName || name, count, columns: attrs });
    }
    res.json({ tables });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/database/:table', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  const model = DB_MODELS[req.params.table];
  if (!model) return res.status(404).json({ error: 'Table not found' });

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 25;
  const search = req.query.search || '';
  const offset = (page - 1) * limit;

  try {
    let where = {};
    if (search) {
      const attrs = Object.keys(model.rawAttributes);
      const stringAttrs = attrs.filter(a => {
        const type = model.rawAttributes[a].type?.constructor?.name || '';
        return type.includes('STRING') || type.includes('TEXT');
      });
      if (stringAttrs.length > 0) {
        where = { [Op.or]: stringAttrs.map(a => ({ [a]: { [Op.like]: '%' + search + '%' } })) };
      }
    }

    const { count, rows } = await model.findAndCountAll({ where, limit, offset, order: [['id', 'DESC']] });
    const columns = Object.keys(model.rawAttributes);
    res.json({ rows: rows.map(r => r.toJSON()), total: count, page, pages: Math.ceil(count / limit), columns });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/database/:table/:id', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  const model = DB_MODELS[req.params.table];
  if (!model) return res.status(404).json({ error: 'Table not found' });
  try {
    const row = await model.findByPk(req.params.id);
    if (!row) return res.status(404).json({ error: 'Row not found' });
    await row.update(req.body);
    res.json({ success: true, row: row.toJSON() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/database/:table/:id', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  const model = DB_MODELS[req.params.table];
  if (!model) return res.status(404).json({ error: 'Table not found' });
  try {
    const row = await model.findByPk(req.params.id);
    if (!row) return res.status(404).json({ error: 'Row not found' });
    await row.destroy();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/database/:table', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  const model = DB_MODELS[req.params.table];
  if (!model) return res.status(404).json({ error: 'Table not found' });
  try {
    const row = await model.create(req.body);
    res.json({ success: true, row: row.toJSON() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/database/:table/truncate/all', async (req, res) => {
  if (!isDbAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
  const model = DB_MODELS[req.params.table];
  if (!model) return res.status(404).json({ error: 'Table not found' });
  try {
    await model.destroy({ where: {}, truncate: true });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
