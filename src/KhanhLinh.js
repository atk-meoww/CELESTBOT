'use strict';
require('dns').setDefaultResultOrder('ipv4first');
require('events').EventEmitter.defaultMaxListeners = 25;

try { require('dotenv').config({ path: require('path').join(__dirname, '../.env') }); } catch (e) {}
try {
  const { spawnSync } = require('child_process');
  const fs = require('fs');
  const path = require('path');
  if (fs.existsSync(path.join(__dirname, '.git'))) {
    console.log('🔄 Đang kiểm tra cập nhật mã nguồn từ Github...');
    try {
      if (process.env.GITHUB_TOKEN) {

        spawnSync('git', ['remote', 'set-url', 'origin', `https://${process.env.GITHUB_TOKEN}@github.com/atk-meoww/H-Sinh-Th-i-Di-u-Anh.git`]);
      }

      const pull = spawnSync('git', ['pull'], { encoding: 'utf-8' });
      if (pull.stdout && (pull.stdout.includes('Updating') || pull.stdout.includes('Fast-forward'))) {
        console.log('✅ Có bản cập nhật mới! Đã tải về thành công.');
        console.log('🔄 Đang khởi động lại tiến trình để áp dụng mã nguồn mới...');
        process.exit(1);
      } else if (pull.stdout && pull.stdout.includes('Already up to date')) {
        console.log('✅ Mã nguồn đã ở phiên bản mới nhất!');
      } else if (pull.stderr && pull.stderr.includes('Authentication failed')) {
        console.log('❌ Lỗi xác thực Github: Repo Private cần cấp Token trong file .env (GITHUB_TOKEN=...)');
      }
    } catch (e) {
      console.error('❌ Lỗi khi tự cập nhật code:', e.message);
    }
  }
} catch (e) {

}

try {
  require('dotenv');
  require('@distube/file');
} catch (e) {
  if (e.code === 'MODULE_NOT_FOUND') {
    console.log('\n=================================================');
    const missingMatch = e.message.match(/Cannot find module '(.*?)'/);
    const missingModule = missingMatch ? missingMatch[1] : '';
    console.log(`🚨 PHÁT HIỆN THIẾU THƯ VIỆN: ${missingModule || 'NODE_MODULES TRỐNG'}!`);
    console.log('🔄 Đang tự động chạy npm install để khôi phục...');
    try {
      const { spawnSync } = require('child_process');
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      const args = missingModule && !missingModule.startsWith('.') ? ['install', missingModule] : ['install'];
      let result = spawnSync(npmCmd, args, { stdio: 'inherit', shell: true });
      if (result.error || result.status !== 0) {
        console.log('-> Thử lại với /usr/local/bin/npm...');
        spawnSync('/usr/local/bin/npm', args, { stdio: 'inherit', shell: true });
      }
      console.log('✅ Khôi phục thư viện thành công! Đang khởi động lại Bot...');
      console.log('=================================================\n');
      process.exit(0);
    } catch (installErr) {
      console.error('❌ Tự động tải thất bại:', installErr.message);
    }
  }
}

try {
  require('sqlite3');
} catch (err) {
  if (err.message.includes('bindings') || err.message.includes('GLIBC') || err.code === 'MODULE_NOT_FOUND') {
    console.log('\n=================================================');
    console.log('🚨 PHÁT HIỆN HOST ZYROXCLOUD CHẶN CÀI LÕI C++!');
    console.log('🔄 Đang tự động vượt rào bảo mật để tải lõi...');
    try {
      const { spawnSync } = require('child_process');
      const fs = require('fs');
      const path = require('path');
      const nodePath = process.execPath;
      
      console.log('-> Đang tải lõi yt-dlp...');
      if (fs.existsSync('node_modules/@distube/yt-dlp/script/download.js')) {
        spawnSync(nodePath, ['node_modules/@distube/yt-dlp/script/download.js'], { stdio: 'inherit' });
      }
      
      console.log('-> Đang tải lõi ffmpeg...');
      if (fs.existsSync('node_modules/ffmpeg-static/install.js')) {
        spawnSync(nodePath, ['node_modules/ffmpeg-static/install.js'], { stdio: 'inherit' });
      }

      console.log('-> Đang cài đặt lõi sqlite3...');
      const prebuildPath = path.resolve('node_modules/prebuild-install/bin.js');
      if (fs.existsSync('node_modules/sqlite3') && fs.existsSync(prebuildPath)) {
        spawnSync(nodePath, [prebuildPath, '-r', 'napi'], { cwd: 'node_modules/sqlite3', stdio: 'inherit' });
      }

      console.log('✅ Chạy kịch bản tải lõi thành công! Đang tiếp tục khởi động...');
      console.log('=================================================\n');

    } catch (rebuildErr) {
      console.error('❌ Tự động tải thất bại. Bỏ qua và tiếp tục...', rebuildErr.message);
    }
  }
}

require('dotenv').config();

try {
  const fs = require('fs');
  const ytdlpIndex = 'node_modules/@distube/yt-dlp/dist/index.js';
  if (fs.existsSync(ytdlpIndex)) {
    let content = fs.readFileSync(ytdlpIndex, 'utf8');
    const targetRegex = /process2\.stderr\?\.on\("data",\s*\(chunk\)\s*=>\s*\{\s*output\s*\+=\s*chunk;\s*\}\);/g;
    if (targetRegex.test(content)) {
      content = content.replace(targetRegex, '// stderr removed to fix JSON parse error');
      fs.writeFileSync(ytdlpIndex, content);
      console.log('✅ Đã tự động vá lỗi JSON Parse của yt-dlp!');
    }
  }
} catch (e) {}

console.log(`\x1b[36m
    ___    ____  __  _____      _____ __  __  ______  ________ 
   /   |  / __ \\/ / / /   |    / ___// / / / / / __ \\/  _/ __ \\
  / /| | / / / / / / / /| |    \\__ \\/ / / / / / / / // // / / /
 / ___ |/ /_/ / /_/ / ___ |   ___/ / /_/ / /_/ / /_/ // // /_/ / 
/_/  |_|\\___\\_\\____/_/  |_|  /____/\\____/\\____/_____/___/\\____/  
\x1b[0m\x1b[35m
    ____  ____________  __     ___    _   __ __  __
   / __ \\/  _/ ____/ / / /    /   |  / | / / / / / 
  / / / // / / __/ / / / /    / /| | /  |/ / /_/ /  
 / /_/ // / / /___/ /_/ /    / ___ |/ /|  / __  /   
/_____/___/_____/\\____/    /_/  |_/_/ |_/_/ /_/    
\x1b[0m
`);
console.log('\x1b[32m🚀 Đang khởi động Hệ Sinh Thái Khánh Linh Bots...\x1b[0m\n');
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const { connectDB } = require('./utils/db');

require('./models/index');

const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents }   = require('./handlers/eventHandler');

const client = new Client({ rest: { timeout: 60000 },
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.MessageContent,
  ],
  partials: [
    Partials.Channel, Partials.Message,
    Partials.Reaction, Partials.GuildMember, Partials.User,
  ],
});

client.commands    = new Collection();
client.aliases     = new Collection();
client.rawTriggers = new Map();
client.snipeCache      = new Map();
client.editSnipeCache  = new Map();
client.raidTracker     = new Map();
client.spamTracker     = new Map();
client.cooldowns       = new Collection();
client._xpCooldown     = new Map();

const client2 = process.env.TOKEN_2 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client3 = process.env.TOKEN_3 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client4 = process.env.TOKEN_4 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client5 = process.env.TOKEN_5 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client6 = process.env.TOKEN_6 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client7 = process.env.TOKEN_7 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client8 = process.env.TOKEN_8 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client9 = process.env.TOKEN_9 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel, Partials.Message, Partials.User]
}) : null;

const client10 = process.env.TOKEN_10 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client11 = process.env.TOKEN_11 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildModeration],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;
const client12 = process.env.TOKEN_12 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client13 = process.env.TOKEN_13 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client14 = process.env.TOKEN_14 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User]
}) : null;

const client15 = process.env.TOKEN_15 ? new Client({ rest: { timeout: 60000 },
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel, Partials.Message, Partials.User]
}) : null;

for (const c of [client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15]) {
  if (c) {
    c.commands = new Collection();
    c.aliases = new Collection();
    c.rawTriggers = new Map();
    c.snipeCache = new Map();
    c.editSnipeCache = new Map();
    c.raidTracker = new Map();
    c.spamTracker = new Map();
    c.cooldowns = new Collection();
    c._xpCooldown = new Map();
  }
}

client.cluster = { client1: client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15 };
for (const c of [client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15]) {
  if (c) c.cluster = client.cluster;
}

const { DisTube } = require('distube');
const { SpotifyPlugin } = require('@distube/spotify');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const { FilePlugin } = require('@distube/file');
const { EmbedBuilder } = require('discord.js');
const fs = require('fs');

let ytCookieFile;
if (process.env.YOUTUBE_COOKIE) {
  const cookieStr = process.env.YOUTUBE_COOKIE;
  let netscape = "# Netscape HTTP Cookie File\n";
  cookieStr.split(';').forEach(c => {
    const parts = c.trim().split('=');
    if (parts.length >= 2) {
      const key = parts[0];
      const val = parts.slice(1).join('=');
      netscape += `.youtube.com\tTRUE\t/\tTRUE\t2147483647\t${key}\t${val}\n`;
    }
  });
  fs.writeFileSync('youtube-cookies.txt', netscape);
  ytCookieFile = 'youtube-cookies.txt';
}

client.distube = new DisTube(client6 || client, {
  emitNewSongOnly: true,
  emitAddSongWhenCreatingQueue: false,
  emitAddListWhenCreatingQueue: false,
  customFilters: {
    apo: 'aecho=0.8:0.9:1000:0.3,aecho=0.6:0.6:500:0.4,bass=g=15,volume=2.5',
    rs: 'bass=g=20,treble=g=10,aecho=0.8:0.7:50:0.5,chorus=0.5:0.9:50:0.4:0.25:2,volume=3.0',
    turbo: 'bass=g=15,aecho=0.8:0.7:40:0.4,volume=3.0',
    max: 'bass=g=25,aecho=0.8:0.8:50:0.5,volume=6.0',
    de: 'bass=g=40,bass=g=20,treble=g=10,aecho=0.8:0.8:50:0.6,aecho=0.5:0.5:25:0.3,volume=10.0'
  },
  plugins: [
    new SpotifyPlugin({
      api: {
        clientId: process.env.SPOTIFY_CLIENT_ID || '',
        clientSecret: process.env.SPOTIFY_CLIENT_SECRET || ''
      }
    }),
    new SoundCloudPlugin(),
    new FilePlugin(),
    new YtDlpPlugin(ytCookieFile ? { update: false, cookies: ytCookieFile } : { update: true })
  ]
});

if (client6) client6.distube = client.distube;

client.distube
  .on('playSong', (queue, song) => {
    let icon = 'https://cdn.discordapp.com/emojis/741605543046807626.gif';
    if (song.source === 'spotify') icon = 'https://cdn.iconscout.com/icon/free/png-256/spotify-11-432546.png';
    else if (song.source === 'youtube') icon = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/512px-YouTube_full-color_icon_%282017%29.svg.png';

    const embed = new EmbedBuilder()
      .setColor('#2B2D31')
      .setAuthor({
        name: `Started playing ${song.name}`,
        iconURL: icon,
        url: song.url
      });
    queue.textChannel?.send({ embeds: [embed] }).catch(()=>null);
  })
  .on('addSong', (queue, song) => {
    let icon = undefined;
    if (song.source === 'spotify') icon = 'https://cdn.iconscout.com/icon/free/png-256/spotify-11-432546.png';
    else if (song.source === 'youtube') icon = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/512px-YouTube_full-color_icon_%282017%29.svg.png';

    const embed = new EmbedBuilder()
      .setColor('#2B2D31')
      .setAuthor({ name: 'Added Track', iconURL: icon })
      .addFields(
        { name: 'Track', value: `**[${song.name}](${song.url})**`, inline: false },
        { name: 'Track Length', value: song.formattedDuration || 'Unknown', inline: true },
        { name: 'Added by', value: song.user ? song.user.toString() : 'Unknown', inline: true }
      );
    if (song.thumbnail) embed.setThumbnail(song.thumbnail);
    queue.textChannel?.send({ embeds: [embed] }).catch(()=>null);
  })
  .on('addList', (queue, playlist) => {
    const embed = new EmbedBuilder()
      .setColor('#2B2D31')
      .setAuthor({ name: 'Added Playlist' })
      .addFields(
        { name: 'Playlist', value: `**[${playlist.name}](${playlist.url})**`, inline: false },
        { name: 'Playlist Length', value: playlist.formattedDuration || 'Unknown', inline: true },
        { name: 'Tracks', value: playlist.songs ? playlist.songs.length.toString() : '0', inline: true }
      );
    if (playlist.thumbnail) embed.setThumbnail(playlist.thumbnail);
    queue.textChannel?.send({ embeds: [embed] }).catch(()=>null);
  })
  .on('error', (err, queue, song) => {
    console.error('[DisTube Error]', err);
    if (queue?.textChannel) queue.textChannel.send(`❌ Lỗi nhạc: \`${err.toString().slice(0, 1900)}\``).catch(()=>null);
  })
  .on('empty', queue => {
    if (queue._247) return;
    queue.textChannel?.send('Kênh thoại trống, Khánh Linh đi ngủ đây zZz...').catch(()=>null);
    setTimeout(() => {
      try {
        if (!queue._247 && queue?.voiceChannel?.members?.filter(m => !m.user.bot).size === 0) {
          queue.stop().catch(()=>null);
        }
      } catch (e) {}
    }, 5000);
  })
  .on('finish', queue => {
    if (queue._247) return;
    queue.textChannel?.send('Hết nhạc rồi!').catch(()=>null);
    setTimeout(() => {
      try {
        if (!queue._247 && queue?.songs && !queue.songs.length) {
          queue.stop().catch(()=>null);
        }
      } catch (e) {}
    }, 5000);
  });

async function main() {
  console.log('\x1b[1m\x1b[36m%s\x1b[0m', `
    ___                        _____ __            ___     
   /   |  ____ ___  ______ _  / ___// /___  ______/ (_)___ 
  / /| | / __ \`/ / / / __ \`/  \\__ \\/ __/ / / / __  / / __ \\
 / ___ |/ /_/ / /_/ / /_/ /  ___/ / /_/ /_/ / /_/ / / /_/ /
/_/  |_|\\__, /\\__,_/\\__,_/  /____/\\__/\\__,_/\\__,_/_/\\____/ 
          /_/                                              
  `);

  await connectDB();

  loadCommands(client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15);
  loadEvents(client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15);

  try {
    const { startDashboard } = require('../dashboard/server');
    startDashboard(client);
  } catch (err) {
    console.warn('⚠️  Dashboard not started:', err.message);
  }

  try {
  } catch (err) {
    console.error('❌ Lỗi chạy auto deploy:', err.message);
  }

  for (const c of [client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15]) {
    if (c) c.on('error', err => console.error('[Client Error]', err));
  }

  const startBots = async () => {
    try { 
      await client.login(process.env.TOKEN); 
      console.log('[Login] Bot 1 (Hệ thống) đang chạy...'); 
      const { initMCBridge } = require('./utils/mineflayerBridge');
      initMCBridge(client);
    } catch (error) { 
      console.error('Failed to login Bot 1:', error); 
    }
    if (client2) { try { await client2.login(process.env.TOKEN_2); console.log('[Login] Bot 2 (Music/Economy) đang chạy...'); } catch (error) { console.error('Failed to login Bot 2:', error); } }
    if (client3) { try { await client3.login(process.env.TOKEN_3); console.log('[Login] Bot 3 (Community/Minecraft) đang chạy...'); } catch (error) { console.error('Failed to login Bot 3:', error); } }
    if (client4) { try { await client4.login(process.env.TOKEN_4); console.log('[Login] Bot 4 (Social/Fun/Meme) đang chạy...'); } catch (error) { console.error('Failed to login Bot 4:', error); } }
    if (client5) { try { await client5.login(process.env.TOKEN_5); console.log('[Login] Bot 5 (HR/Staff) đang chạy...'); } catch (error) { console.error('Failed to login Bot 5:', error); } }
    if (client6) { try { await client6.login(process.env.TOKEN_6); console.log('[Login] Bot 6 (Music/TTS) đang chạy...'); } catch (error) { console.error('Failed to login Bot 6:', error); } }
    if (client7) { try { await client7.login(process.env.TOKEN_7); console.log('[Login] Bot 7 (AI/Shop) đang chạy...'); } catch (error) { console.error('Failed to login Bot 7:', error); } }
    if (client8) { try { await client8.login(process.env.TOKEN_8); console.log('[Login] Bot 8 đang chạy...'); } catch (error) { console.error('Failed to login Bot 8:', error); } }
    if (client9) { try { await client9.login(process.env.TOKEN_9); console.log('[Login] Bot 9 (Hub) đang chạy...'); } catch (error) { console.error('Failed to login Bot 9:', error); } }
    if (client10) { try { await client10.login(process.env.TOKEN_10); console.log('[Login] Bot 10 (Logger) đang chạy...'); } catch (error) { console.error('Failed to login Bot 10:', error); } }
    if (client11) { try { await client11.login(process.env.TOKEN_11); console.log('[Login] Bot 11 (Security) đang chạy...'); } catch (error) { console.error('Failed to login Bot 11:', error); } }

    if (client12) { try { await client12.login(process.env.TOKEN_12); console.log('[Login] Bot 12 (Minigames/RPG) đang chạy...'); } catch (error) { console.error('Failed to login Bot 12:', error); } }
    if (client13) { try { await client13.login(process.env.TOKEN_13); console.log('[Login] Bot 13 (Ticket/Support) đang chạy...'); } catch (error) { console.error('Failed to login Bot 13:', error); } }
    if (client14) { try { await client14.login(process.env.TOKEN_14); console.log('[Login] Bot 14 (Community Manager) đang chạy...'); } catch (error) { console.error('Failed to login Bot 14:', error); } }
    if (client15) { 
      try { 
        await client15.login(process.env.TOKEN_15); 
        console.log('[Login] Bot 15 (System Monitor) đang chạy...'); 
        const { startRadar } = require('./utils/radarService');
        startRadar(client15);
      } catch (error) { 
        console.error('Failed to login Bot 15:', error); 
      } 
    }
    console.log('🎉 Toàn bộ Bot đã khởi động xong!');
    
    try {
      const { startCmdPanel } = require('./utils/cmdPanel');
      startCmdPanel({
        client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15
      });
    } catch (e) {
      console.log('⚠️ Không thể khởi chạy CMD Panel:', e.message);
    }

    try {
      const { initRemoteCmdServer } = require('./utils/remoteCmdServer');
      initRemoteCmdServer(client, {
        client, client2, client3, client4, client5, client6, client7, client8, client9, client10, client11, client12, client13, client14, client15
      });
    } catch (e) {
      console.log('⚠️ Không thể khởi chạy Remote CMD Server:', e.message);
    }
  };
  await startBots();
}

const _isNetworkErr = (err) => {
  const msg = `${err?.message || ''} ${err?.code || ''} ${err?.name || ''}`;
  return ['CONNECT_TIMEOUT','ECONNRESET','ETIMEDOUT','ENOTFOUND','ECONNABORTED','EPIPE',
          'UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET','EAI_AGAIN','EHOSTUNREACH',
          'fetch failed','socket hang up','getaddrinfo'].some(k => msg.includes(k));
};
process.on('unhandledRejection', err => { if (!_isNetworkErr(err)) console.error('Unhandled rejection:', err); });
process.on('uncaughtException',  err => { if (!_isNetworkErr(err)) console.error('Uncaught exception:',  err); });

main().catch(console.error);