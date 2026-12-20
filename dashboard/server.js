'use strict';
require('dotenv').config();
const express    = require('express');
const session    = require('express-session');
const passport   = require('passport');
const path       = require('path');
const http       = require('http');
const { Server } = require('socket.io');
const ngrok      = require('@ngrok/ngrok');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: '*' } });

const DiscordStrategy = require('passport-discord').Strategy;
passport.use(new DiscordStrategy({
  clientID:    process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  callbackURL:  process.env.DASHBOARD_CALLBACK_URL || 'http://localhost:3000/auth/callback',
  scope:        ['identify', 'guilds']
}, (accessToken, refreshToken, profile, done) => done(null, profile)));

passport.serializeUser((user, done)  => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dieuan-stela-smp-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(passport.initialize());
app.use(passport.session());

function isAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  if (req.path.startsWith('/api')) return res.status(401).json({ error: 'Unauthorized' });
  res.redirect('/login');
}
function isAdmin(req, res, next) {
  if (!req.isAuthenticated()) {
    if (req.path.startsWith('/api')) return res.status(401).json({ error: 'Unauthorized' });
    return res.redirect('/login');
  }
  if (req.user.id === process.env.OWNER_ID || req.user.username === 'nguyenkhanhlinh') return next();
  if (req.path.startsWith('/api')) return res.status(403).json({ error: 'Forbidden' });
  return res.redirect('/dashboard');
}

let _discordClient = null;

const authRouter = require('./routes/auth');
const apiRouter  = require('./routes/api');
apiRouter._setClient = (c) => { _discordClient = c; apiRouter._client = c; };

app.use('/auth', authRouter);
app.use('/api',  isAuth, apiRouter);

app.get('/',          (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/login',     (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/dashboard', isAuth, (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/database',  isAdmin, (req, res) => res.sendFile(path.join(__dirname, 'public', 'database.html')));
app.get('/guild/:id', isAuth, (req, res) => res.sendFile(path.join(__dirname, 'public', 'guild.html')));
app.get('/guild/:id/:page', isAuth, (req, res) => res.sendFile(path.join(__dirname, 'public', 'guild.html')));

const os = require('os');
const fs = require('fs');

let cachedDiskStats = { used: '0.00', max: '0.00' };
setInterval(() => {
  try {
    fs.statfs(__dirname, (err, stat) => {
      if (err || !stat) return;
      const totalDisk = (stat.blocks * stat.bsize) / 1024 / 1024 / 1024;
      const freeDisk = (stat.bfree * stat.bsize) / 1024 / 1024 / 1024;
      cachedDiskStats = {
        used: (totalDisk - freeDisk).toFixed(2),
        max: totalDisk.toFixed(2)
      };
    });
  } catch(e) {}
}, 60000);

function getCpuInfo() {
  const cpus = os.cpus();
  let user = 0, nice = 0, sys = 0, idle = 0, irq = 0;
  for(let cpu in cpus) {
    if (!cpus.hasOwnProperty(cpu)) continue;
    user += cpus[cpu].times.user;
    nice += cpus[cpu].times.nice;
    sys += cpus[cpu].times.sys;
    irq += cpus[cpu].times.irq;
    idle += cpus[cpu].times.idle;
  }
  return { idle, total: user + nice + sys + idle + irq };
}

let lastCpu = getCpuInfo();

io.on('connection', socket => {
  const emit = () => {
    if (!_discordClient) return;

    const currentCpu = getCpuInfo();
    const idleDiff = currentCpu.idle - lastCpu.idle;
    const totalDiff = currentCpu.total - lastCpu.total;
    const cpuPercent = totalDiff === 0 ? "0.00" : (100 - (100 * idleDiff / totalDiff)).toFixed(2);
    lastCpu = currentCpu;

    const totalRam = os.totalmem() / 1024 / 1024 / 1024;
    const freeRam = os.freemem() / 1024 / 1024 / 1024;
    const usedRam = totalRam - freeRam;

    socket.emit('stats', {
      guilds:   _discordClient.guilds.cache.size,
      users:    _discordClient.guilds.cache.reduce((a, g) => a + g.memberCount, 0),
      uptime:   Math.floor((_discordClient.uptime || 0) / 1000),
      ping:     _discordClient.ws.ping,
      commands: _discordClient.commands?.size || 0,
      aliases:  _discordClient.aliases?.size  || 0,
      status:   'online',
      sys: {
        cpu: cpuPercent,
        ram: usedRam.toFixed(2) + ' GiB',
        ramMax: totalRam.toFixed(2) + ' GiB',
        disk: cachedDiskStats.used + ' GiB',
        diskMax: cachedDiskStats.max + ' GiB',
        netRx: 0,
        netTx: 0
      }
    });
  };
  emit();
  const t = setInterval(emit, 5000);
  socket.on('disconnect', () => clearInterval(t));
});

function startDashboard(discordClient) {
  _discordClient = discordClient;
  apiRouter._setClient(discordClient);
  if (typeof authRouter._setClient === 'function') authRouter._setClient(discordClient);

  const WEB_PORT = process.env.SERVER_PORT || parseInt(process.env.DASHBOARD_PORT) || 3000;
  server.listen(WEB_PORT, async () => {
    const localUrl = `http://localhost:${WEB_PORT}`;
    console.log(`💻 Local Dashboard: ${localUrl}`);
    
    try {
      if (process.env.NGROK_AUTHTOKEN && process.env.NGROK_DOMAIN) {
        const listener = await ngrok.forward({
          addr: WEB_PORT,
          authtoken: process.env.NGROK_AUTHTOKEN,
          domain: process.env.NGROK_DOMAIN
        });
        
        console.log(`\n=================================================`);
        console.log(`🚀 BẢNG ĐIỀU KHIỂN (DASHBOARD) ĐÃ ONLINE!`);
        console.log(`👉 Link truy cập vĩnh viễn: ${listener.url()}`);
        console.log(`=================================================\n`);
      } else {
        console.log(`\n⚠️ Chưa cài đặt cấu hình NGROK trong file .env!`);
      }
    } catch (err) {
      console.log('❌ Lỗi tạo đường hầm Ngrok:', err.message);
    }
  });
}

module.exports = { app, server, io, isAuth, isAdmin, startDashboard };
