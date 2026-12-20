const readline = require('readline');
const os = require('os');
const { version } = require('discord.js');

let clients = {};
let panelActive = false;

function formatUptime(ms) {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${days}d ${hours}h ${minutes}m`;
}

function getMemoryUsage() {
    const free = os.freemem();
    const total = os.totalmem();
    const used = total - free;
    return `${(used / 1024 / 1024 / 1024).toFixed(2)} GB / ${(total / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function drawPanel() {
    console.clear();
    console.log(`\x1b[36m\x1b[1m=== 🚀 BẢNG ĐIỀU KHIỂN HỆ THỐNG KHÁNH LINH BOT ===\x1b[0m\n`);
    
    console.log(`\x1b[33m💻 TÀI NGUYÊN MÁY CHỦ:\x1b[0m`);
    console.log(`- RAM: \x1b[32m${getMemoryUsage()}\x1b[0m`);
    console.log(`- Uptime: \x1b[32m${formatUptime(process.uptime() * 1000)}\x1b[0m`);
    console.log(`- D.JS Version: \x1b[32mv${version}\x1b[0m\n`);

    console.log(`\x1b[33m🤖 TRẠNG THÁI 15 BOTS:\x1b[0m`);
    
    console.log(`\x1b[90m┌─────┬──────────────────────────┬──────────┬──────────┬──────────┐\x1b[0m`);
    console.log(`\x1b[90m│\x1b[0m \x1b[1mBot\x1b[0m \x1b[90m│\x1b[0m \x1b[1mTên Bot\x1b[0m                  \x1b[90m│\x1b[0m \x1b[1mPing\x1b[0m     \x1b[90m│\x1b[0m \x1b[1mServers\x1b[0m  \x1b[90m│\x1b[0m \x1b[1mUsers\x1b[0m    \x1b[90m│\x1b[0m`);
    console.log(`\x1b[90m├─────┼──────────────────────────┼──────────┼──────────┼──────────┤\x1b[0m`);

    for (let i = 1; i <= 15; i++) {
        const client = clients[`client${i === 1 ? '' : i}`];
        const num = i.toString().padEnd(3, ' ');
        
        if (client && client.isReady()) {
            const rawName = client.user.username.replace(/[\u1000-\uFFFF]/g, '?'); 
            const name = (rawName.substring(0, 22) || 'Unknown').padEnd(24, ' ');
            const ping = (client.ws.ping + 'ms').padEnd(8, ' ');
            const guilds = client.guilds.cache.size.toString().padEnd(8, ' ');
            const users = client.users.cache.size.toString().padEnd(8, ' ');
            console.log(`\x1b[90m│\x1b[0m \x1b[32m${num}\x1b[0m \x1b[90m│\x1b[0m \x1b[36m${name}\x1b[0m \x1b[90m│\x1b[0m \x1b[32m${ping}\x1b[0m \x1b[90m│\x1b[0m \x1b[33m${guilds}\x1b[0m \x1b[90m│\x1b[0m \x1b[35m${users}\x1b[0m \x1b[90m│\x1b[0m`);
        } else {
            console.log(`\x1b[90m│\x1b[0m \x1b[31m${num}\x1b[0m \x1b[90m│\x1b[0m \x1b[31m${'Đang offline/khởi động...'.padEnd(24, ' ')}\x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m`);
        }
    }
    
    console.log(`\x1b[90m└─────┴──────────────────────────┴──────────┴──────────┴──────────┘\x1b[0m\n`);
    
    console.log(`\x1b[33m🎮 BẢNG ĐIỀU KHIỂN (Gõ số và nhấn Enter):\x1b[0m`);
    console.log(`\x1b[36m[1]\x1b[0m Làm mới bảng trạng thái (Refresh)`);
    console.log(`\x1b[36m[2]\x1b[0m Tải lại Lệnh (Reload Commands) cho toàn bộ Bot`);
    console.log(`\x1b[36m[3]\x1b[0m Gửi thông báo đến 1 kênh (Gửi bằng Bot 1)`);
    console.log(`\x1b[36m[4]\x1b[0m Thoát Panel (Tiếp tục xem Log)`);
    console.log(`\x1b[90m=================================================\x1b[0m`);
    process.stdout.write(`\x1b[1mChọn chức năng (1-4): \x1b[0m`);
}

function startCmdPanel(clientInstances) {
    clients = clientInstances;
    let inputState = 'MENU';
    let announceChannelId = '';
    
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        terminal: false
    });

    console.log(`\n\x1b[32m✅ CMD Panel đã sẵn sàng! Gõ \x1b[1m"menu"\x1b[0m\x1b[32m và nhấn Enter để mở Bảng điều khiển.\x1b[0m\n`);

    rl.on('line', (line) => {
        const input = line.trim().toLowerCase();
        
        if (!panelActive && input === 'menu') {
            panelActive = true;
            inputState = 'MENU';
            drawPanel();
            return;
        }

        if (panelActive) {
            if (inputState === 'WAIT_CHANNEL') {
                announceChannelId = input;
                if (announceChannelId === 'cancel') {
                    inputState = 'MENU';
                    drawPanel();
                    return;
                }
                console.log(`\x1b[36mNhập nội dung thông báo (hỗ trợ \\n để xuống dòng, gõ 'cancel' để hủy):\x1b[0m`);
                inputState = 'WAIT_MSG';
                return;
            }

            if (inputState === 'WAIT_MSG') {
                if (input === 'cancel') {
                    inputState = 'MENU';
                    drawPanel();
                    return;
                }
                const msg = line.replace(/\\n/g, '\n');
                const client1 = clients.client;
                
                if (!client1) {
                    console.log(`\x1b[31m❌ Lỗi: Bot 1 chưa sẵn sàng.\x1b[0m`);
                    setTimeout(() => { inputState = 'MENU'; drawPanel(); }, 2000);
                    return;
                }
                
                const channel = client1.channels.cache.get(announceChannelId);
                if (!channel) {
                     console.log(`\x1b[31m❌ Không tìm thấy kênh với ID: ${announceChannelId}\x1b[0m`);
                     setTimeout(() => { inputState = 'MENU'; drawPanel(); }, 2000);
                     return;
                }
                
                channel.send(msg).then(() => {
                     console.log(`\x1b[32m✅ Đã gửi thông báo thành công!\x1b[0m`);
                }).catch(err => {
                     console.log(`\x1b[31m❌ Lỗi khi gửi: ${err.message}\x1b[0m`);
                }).finally(() => {
                     setTimeout(() => { inputState = 'MENU'; drawPanel(); }, 2500);
                });
                return;
            }

            switch (input) {
                case '1':
                    drawPanel();
                    break;
                case '2':
                    console.log(`\n\x1b[33m⏳ Đang tải lại toàn bộ lệnh cho 15 Bot...\x1b[0m`);
                    try {
                        const fs = require('fs');
                        const path = require('path');
                        const cmdPath = path.join(__dirname, '..', 'commands');
                        const handlerPath = path.join(__dirname, '..', 'handlers', 'commandHandler.js');
                        
                        if (require.cache[require.resolve(handlerPath)]) {
                            delete require.cache[require.resolve(handlerPath)];
                        }
                        
                        function clearCache(dir) {
                            if (!fs.existsSync(dir)) return;
                            const files = fs.readdirSync(dir);
                            for (const file of files) {
                                const fullPath = path.join(dir, file);
                                if (fs.statSync(fullPath).isDirectory()) {
                                    clearCache(fullPath);
                                } else if (fullPath.endsWith('.js')) {
                                    if (require.cache[require.resolve(fullPath)]) {
                                        delete require.cache[require.resolve(fullPath)];
                                    }
                                }
                            }
                        }
                        clearCache(cmdPath);
                        
                        for (let i = 1; i <= 15; i++) {
                            const client = clients[`client${i === 1 ? '' : i}`];
                            if (client) {
                                if (client.commands) client.commands.clear();
                                if (client.aliases) client.aliases.clear();
                                if (client.rawTriggers) client.rawTriggers.clear();
                            }
                        }
                        
                        const { loadCommands } = require('../handlers/commandHandler');
                        loadCommands(
                            clients.client, clients.client2, clients.client3, clients.client4, clients.client5,
                            clients.client6, clients.client7, clients.client8, clients.client9, clients.client10,
                            clients.client11, clients.client12, clients.client13, clients.client14, clients.client15
                        );
                        
                        console.log(`\x1b[32m✅ Đã tải lại toàn bộ lệnh thành công!\x1b[0m`);
                    } catch (err) {
                        console.log(`\x1b[31m❌ Lỗi khi tải lại lệnh: ${err.message}\x1b[0m`);
                    }
                    setTimeout(() => drawPanel(), 3500);
                    break;
                case '3':
                    console.log(`\n\x1b[36mNhập ID của kênh muốn gửi thông báo (gõ 'cancel' để hủy):\x1b[0m`);
                    inputState = 'WAIT_CHANNEL';
                    break;
                case '4':
                case 'menu':
                    panelActive = false;
                    console.clear();
                    console.log(`\x1b[32m✅ Đã đóng Panel. Màn hình sẽ hiển thị Log bình thường.\x1b[0m`);
                    console.log(`\x1b[90mGõ "menu" để mở lại bất cứ lúc nào.\x1b[0m\n`);
                    break;
                default:
                    drawPanel();
                    break;
            }
        }
    });
}

module.exports = { startCmdPanel };
