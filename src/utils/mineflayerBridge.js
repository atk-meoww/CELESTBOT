const mineflayer = require('mineflayer');
const { EmbedBuilder } = require('discord.js');

let mcBot = null;
let discordClient = null;
let reconnectTimer = null;
const CHANNEL_ID = '1533485956097773648';
const PUNISH_CHANNEL_ID = '1533485661288529991';
const MC_HOST = 'stelamc.xyz';
const MC_PORT = 25565;
const MC_USERNAME = 'KhanhLinh';
const MC_PASSWORD = '20072008nguyenkhanhlinh';

function createBot() {
    if (mcBot) {
        try { mcBot.quit(); } catch(e) {}
    }

    console.log('[MC] Đang kết nối tới ' + MC_HOST + ' (Premium Account)');
    mcBot = mineflayer.createBot({
        host: MC_HOST,
        port: MC_PORT,
        username: MC_USERNAME,
        auth: 'microsoft',
        version: false
    });

    mcBot.on('login', () => {
        console.log(`[MC] Đã đăng nhập vào server với tên ${mcBot.username}`);
        sendToDiscord('✅ **Máy chủ đang chạy** (Bot đã đăng nhập)');
    });

    mcBot.on('spawn', async () => {
        console.log(`[MC] Bot đã spawn vào world`);
        mcBot.chat(`/login ${MC_PASSWORD}`);
        
        setTimeout(async () => {
            try {
                const hotbar = mcBot.inventory.slots.slice(36, 45);
                let navItem = hotbar.find(item => item && item.name === 'nether_star');
                if (!navItem) navItem = hotbar[4];
                
                if (navItem) {
                    console.log(`[MC] Tìm thấy item điều hướng: ${navItem.name} ở slot ${navItem.slot}`);
                    mcBot.setQuickBarSlot(navItem.slot - 36);
                    mcBot.activateItem();
                } else {
                    console.log('[MC] Không thấy item điều hướng nào trên tay, thử bấm slot 0');
                    mcBot.setQuickBarSlot(0);
                    mcBot.activateItem();
                }
            } catch(e) {
                console.error('[MC] Lỗi khi mở menu:', e);
            }
        }, 3000);
    });

    mcBot.on('windowOpen', (window) => {
        console.log(`[MC] Menu đã mở: ${window.title}`);
        
        const targetItem = window.slots.find(item => {
            if (!item) return false;
            if (item.name === 'diamond') return true;
            const customName = item.customName ? item.customName.toLowerCase() : '';
            return customName.includes('eco') || customName.includes('stela');
        });

        if (targetItem) {
            console.log(`[MC] Đang click vào server: ${targetItem.customName || targetItem.name}`);
            mcBot.clickWindow(targetItem.slot, 0, 0);
        } else {
            console.log('[MC] Không tìm thấy cụm Stela, thử click vào ô giữa (slot 13)...');
            mcBot.clickWindow(13, 0, 0);
        }
    });

    let pState = null;

    function flushPunishment() {
        if (!pState || !discordClient) return;
        const channel = discordClient.channels.cache.get(PUNISH_CHANNEL_ID);
        if (channel) {
            const actionMap = { 'ban': 'Banned', 'kick': 'Kicked', 'mute': 'Muted' };
            const embed = new EmbedBuilder()
                .setTitle(actionMap[pState.action] || 'Punishment')
                .setColor('#ff0000');
            
            let desc = `**${pState.player}** Đã Bị ${pState.action.charAt(0).toUpperCase() + pState.action.slice(1)}!\n`;
            desc += `**Bởi:**\n${pState.staff}\n`;
            if (pState.action !== 'kick' && pState.duration !== 'N/A') {
                desc += `**Thời Hạn:**\n${pState.duration}\n`;
            }
            desc += `**Lý Do:**\n${pState.reason}`;
            
            embed.setDescription(desc);
            channel.send({ embeds: [embed] }).catch(console.error);
        }
        pState = null;
    }

    function processPunishmentLine(line) {
        if (!pState) {
            const match = line.match(/^([a-zA-Z0-9_]+)\s+Đã Bị (Ban|Kick|Mute)!/i);
            if (match) {
                pState = {
                    player: match[1], action: match[2].toLowerCase(),
                    staff: 'N/A', duration: 'N/A', reason: 'N/A',
                    expecting: 'staff_label',
                    timeout: setTimeout(flushPunishment, 1500)
                };
            }
            return !!match;
        }

        clearTimeout(pState.timeout);
        pState.timeout = setTimeout(flushPunishment, 1500);

        if (line.includes('Bởi:')) { pState.expecting = 'staff'; return true; }
        if (pState.expecting === 'staff') { pState.staff = line; pState.expecting = 'duration_label_or_reason_label'; return true; }
        
        if (line.includes('Thời Hạn:')) { pState.expecting = 'duration'; return true; }
        if (pState.expecting === 'duration') { pState.duration = line; pState.expecting = 'reason_label'; return true; }
        
        if (line.includes('Lý Do:')) { pState.expecting = 'reason'; return true; }
        if (pState.expecting === 'reason') {
            pState.reason = line;
            clearTimeout(pState.timeout);
            flushPunishment();
            return true;
        }
        return false;
    }

    mcBot.on('message', (jsonMsg, position) => {
        const msg = jsonMsg.toString().trim();
        if (!msg || msg.length === 0) return;
        
        console.log(`[MC CHAT] ${msg}`);

        if (msg.includes('đăng nhập') || msg.includes('login') || msg.includes('register') || msg.includes('mật khẩu')) return;

        const lines = msg.split('\n').map(l => l.trim()).filter(l => l);
        let handledAsPunishment = false;
        for (const line of lines) {
            if (processPunishmentLine(line.replace(/§[0-9a-fk-or]/ig, ''))) {
                handledAsPunishment = true;
            }
        }
        if (handledAsPunishment) return;

        if (msg.includes('đã vào máy chủ')) {
            sendToDiscord(`🎉 ${msg}`);
            return;
        }
        if (msg.includes('đã rời máy chủ')) {
            sendToDiscord(`😴 ${msg}`);
            return;
        }

        
        let playerName = null;
        let content = msg;

        const match1 = msg.match(/<([^>]+)>\s*(.*)/);
        const match2 = msg.match(/([^ ]+)\s*»\s*(.*)/);
        const match3 = msg.match(/\[[^\]]+\]\s*([^:]+):\s*(.*)/);

        if (match1) { playerName = match1[1].replace(/§[0-9a-fk-or]/ig, ''); content = match1[2]; }
        else if (match2) { playerName = match2[1].replace(/§[0-9a-fk-or]/ig, ''); content = match2[2]; }
        else if (match3) { playerName = match3[1].replace(/§[0-9a-fk-or]/ig, ''); content = match3[2]; }

        if (playerName) {
            playerName = playerName.trim();
            const emoji = getEmojiForPlayer(playerName);
            sendToDiscord(`${emoji} **${playerName}** 🟡 ${content}`);
        } else {
            sendToDiscord(`💬 ${msg}`);
        }
    });

    mcBot.on('kicked', (reason) => {
        console.log(`[MC] Bị kick: ${reason}`);
    });

    mcBot.on('end', () => {
        console.log('[MC] Bot đã ngắt kết nối, thử lại sau 60s...');
        sendToDiscord('❌ **Máy chủ đã tắt** (hoặc bot bị văng, đang kết nối lại sau 60s...)');
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(createBot, 60000);
    });

    mcBot.on('error', (err) => {
        console.error('[MC] Lỗi:', err);
    });
}

function getEmojiForPlayer(playerName) {
    if (!discordClient) return '👤';
    const emoji = discordClient.emojis.cache.find(e => e.name.toLowerCase() === playerName.toLowerCase());
    if (emoji) return `<:${emoji.name}:${emoji.id}>`;
    return '👤';
}

function sendToDiscord(content) {
    if (!discordClient) return;
    const channel = discordClient.channels.cache.get(CHANNEL_ID);
    if (channel) {
        channel.send(content).catch(console.error);
    }
}

function initMCBridge(client) {
    discordClient = client;
    createBot();

    client.on('messageCreate', (message) => {
        if (message.author.bot) return;
        if (message.channel.id === CHANNEL_ID) {
            if (mcBot && mcBot.player) {
                const text = message.content.replace(/\n/g, ' ').substring(0, 100);
                mcBot.chat(`[Discord] ${message.author.username}: ${text}`);
            }
        }
    });
}

function stopMCBridge() {
    if (mcBot) {
        clearTimeout(reconnectTimer);
        mcBot.quit();
        mcBot = null;
        sendToDiscord('❌ Bot MC đã ngắt kết nối thủ công.');
    }
}

module.exports = { initMCBridge, stopMCBridge };
