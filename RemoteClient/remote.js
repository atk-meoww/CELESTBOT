const { Client, GatewayIntentBits, ChannelType, PermissionFlagsBits } = require('discord.js');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.json');
let token = '';

if (fs.existsSync(configPath)) {
    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        token = config.token;
    } catch (e) {}
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

function drawPanel(payload) {
    console.clear();
    
    const asciiArt = [
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡠⠔⠉⠀⣄⠀⠀⠀⠀⢀⣀⠤⠐⠚⠙",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠠⠐⠁⠀⠀⠀⠀⢀⡇⠐⠉⠀⠀⠀⠀⠀⠀⠀",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⠊⠁⠀⠈⠀⠀⠀⠈⠀⠀⠀⠀⠀⠀⠀⡀⡐⡌⢆",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡠⠃⠀⠀⠀⠀⠠⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⠪⢨⢊⠂",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⠁⠀⡀⠀⠀⠀⢀⠠⢄⢄⢔⢖⠲⣤⢤⣄⠀⢪⢘⠌⠀",
        "⠀⠀⠀⠀⠀⠀⠀⠀⢀⡠⠁⠠⠠⣄⠀⠐⠃⢈⠀⢢⠡⡣⠫⡅⡯⠛⠚⠹⠕⠀⠀⡘",
        "⠀⠀⠀⠀⠀⠀⠀⣰⡢⠐⠈⡠⡑⠜⢛⢃⠠⠀⠨⠠⠑⢈⠁⡑⠃⠀⠀⠀⠀⠀⡔⠁",
        "⠀⠀⠀⠀⠀⠀⠀⠁⠅⢌⠠⠂⠁⠀⠘⢈⠡⠂⠠⠀⠂⠀⠂⠀⠀⠀⠀⠀⠀⣈⣃⠀",
        "⠀⠀⠀⠀⠀⠀⠀⡠⠘⠁⠀⠀⠀⠀⠀⡂⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⢒⠝⢌⠢⡑",
        "⠀⠀⠀⠀⠀⠄⠂⠀⠀⠀⠀⠀⣀⡼⡕⡪⢋⠕⡡⠣⡩⠪⡑⢍⠫⡫⠫⣖⢯⢦⠵⠜",
        "⠀⠀⠀⢀⠊⠀⠀⠀⠀⠀⠀⣠⢍⠢⡊⣔⢡⢊⠔⡑⢌⠬⢌⠢⡃⡊⡪⣷⢫⠨⡱⡀",
        "⠀⠀⠀⢲⠀⠀⠀⠀⠀⢀⠰⡟⡢⢣⠨⡂⡪⢐⢑⢌⠢⡑⡔⠵⠊⠂⠊⢿⠑⠕⣈⡇",
        "⠀⠀⠀⠘⢤⠀⠀⠀⠀⠈⠀⢳⠨⠢⡑⠌⡢⢑⠰⢐⡵⠚⠁⠀⠀⠀⠀⠈⡄⠀⠈⠀",
        "⠀⠀⠀⠀⠀⠈⠓⠠⢄⡀⡤⠀⠛⣔⡈⠢⢨⠔⠚⠁⠠⠀⠀⠀⠀⠀⠀⠀⠸⠀⠀⠀",
        "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⠁⠀⠀⠈⠁⠉⠁⠀⠀⠀⠀⠠⠀⠀⠀⠀⠀⠀⠀⣇⠀⠀"
    ];

    const infoLines = [
        `\x1b[35m\x1b[1mADMIN\x1b[0m@\x1b[36m\x1b[1mREMOTE-ZYROX-CONSOLE\x1b[0m`,
        ``,
        `\x1b[36m🚀\x1b[0m \x1b[1mTÀI NGUYÊN MÁY CHỦ HOST\x1b[0m`,
        `\x1b[36m\x1b[0m \x1b[33mRAM:\x1b[0m \x1b[32m${payload.ram}\x1b[0m`,
        `\x1b[35m󰔚\x1b[0m \x1b[33mUptime:\x1b[0m \x1b[32m${payload.uptime}\x1b[0m`,
        `\x1b[32m\x1b[0m \x1b[33mDiscord.JS:\x1b[0m \x1b[32mv${payload.djsVersion}\x1b[0m`,
        ``,
        `\x1b[31m● \x1b[33m● \x1b[32m● \x1b[36m● \x1b[34m● \x1b[35m● \x1b[37m●\x1b[0m`
    ];

    for (let i = 0; i < asciiArt.length; i++) {
        const color = i < 5 ? '\x1b[36m' : (i < 10 ? '\x1b[96m' : '\x1b[94m');
        let line = `${color}${asciiArt[i]}\x1b[0m`;
        
        if (i < infoLines.length) {
            line += `   ${infoLines[i]}`;
        }
        console.log(line);
    }
    
    console.log(`\n\x1b[33m🤖 TRẠNG THÁI 15 BOTS:\x1b[0m`);
    console.log(`\x1b[90m┌─────┬──────────────────────────┬──────────┬──────────┬──────────┐\x1b[0m`);
    console.log(`\x1b[90m│\x1b[0m \x1b[1mBot\x1b[0m \x1b[90m│\x1b[0m \x1b[1mTên Bot\x1b[0m                  \x1b[90m│\x1b[0m \x1b[1mPing\x1b[0m     \x1b[90m│\x1b[0m \x1b[1mServers\x1b[0m  \x1b[90m│\x1b[0m \x1b[1mUsers\x1b[0m    \x1b[90m│\x1b[0m`);
    console.log(`\x1b[90m├─────┼──────────────────────────┼──────────┼──────────┼──────────┤\x1b[0m`);

    for (const bot of payload.bots) {
        const num = bot.id.toString().padEnd(3, ' ');
        if (bot.status === 'online') {
            const name = (bot.name || 'Unknown').padEnd(24, ' ');
            const ping = (bot.ping + 'ms').padEnd(8, ' ');
            const guilds = bot.guilds.toString().padEnd(8, ' ');
            const users = bot.users.toString().padEnd(8, ' ');
            console.log(`\x1b[90m│\x1b[0m \x1b[32m${num}\x1b[0m \x1b[90m│\x1b[0m \x1b[36m${name}\x1b[0m \x1b[90m│\x1b[0m \x1b[32m${ping}\x1b[0m \x1b[90m│\x1b[0m \x1b[33m${guilds}\x1b[0m \x1b[90m│\x1b[0m \x1b[35m${users}\x1b[0m \x1b[90m│\x1b[0m`);
        } else {
            console.log(`\x1b[90m│\x1b[0m \x1b[31m${num}\x1b[0m \x1b[90m│\x1b[0m \x1b[31m${'Đang offline/khởi động...'.padEnd(24, ' ')}\x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m \x1b[31mN/A     \x1b[0m \x1b[90m│\x1b[0m`);
        }
    }
    
    console.log(`\x1b[90m└─────┴──────────────────────────┴──────────┴──────────┴──────────┘\x1b[0m\n`);
    
    console.log(`\x1b[33m🎮 ĐIỀU KHIỂN REMOTE (Gõ số và Enter):\x1b[0m`);
    console.log(`  \x1b[36m[1]\x1b[0m Làm mới dữ liệu Host`);
    console.log(`  \x1b[36m[2]\x1b[0m Tải lại Lệnh (Reload Commands) cho toàn bộ Bot`);
    console.log(`  \x1b[36m[3]\x1b[0m Gửi thông báo đến Server (Broadcast)`);
    console.log(`  \x1b[36m[4]\x1b[0m Xóa log trong kênh Relay bí mật`);
    console.log(`  \x1b[36m[5]\x1b[0m Thoát`);
    console.log(`  \x1b[36m[6]\x1b[0m Đồng bộ/Upload Code lên Host`);
    console.log(`\x1b[90m=================================================\x1b[0m`);
    process.stdout.write(`\x1b[36m\x1b[1m❯ Chọn tính năng: \x1b[0m`);
}

function start() {
    if (!token) {
        rl.question('\x1b[33mVui lòng nhập Token của Bot 1 để kết nối Remote CMD: \x1b[0m', (ans) => {
            token = ans.trim();
            fs.writeFileSync(configPath, JSON.stringify({ token }));
            start();
        });
        return;
    }

    console.log('\x1b[36m⏳ Đang kết nối tới Discord Gateway...\x1b[0m');

    const client = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMessages,
            GatewayIntentBits.MessageContent
        ]
    });

    let relayChannel = null;
    let inputState = 'WAIT_READY';
    let announceChannelId = '';
    let currentPayload = null;

    client.once('ready', async () => {
        console.log(`\x1b[32m✅ Đăng nhập thành công với tư cách ${client.user.tag}\x1b[0m`);
        
        const guild = client.guilds.cache.get('1533054772276367390') || client.guilds.cache.first();
        if (!guild) {
            console.log('\x1b[31m❌ Bot chưa tham gia server nào!\x1b[0m');
            process.exit(1);
        }

        relayChannel = guild.channels.cache.find(c => c.name === 'remote-cmd-relay' && c.type === ChannelType.GuildText);
        
        if (!relayChannel) {
            console.log('\x1b[33m⏳ Không tìm thấy kênh #remote-cmd-relay. Đang tự động tạo mới...\x1b[0m');
            try {
                relayChannel = await guild.channels.create({
                    name: 'remote-cmd-relay',
                    type: ChannelType.GuildText,
                    permissionOverwrites: [
                        {
                            id: guild.roles.everyone.id,
                            deny: [PermissionFlagsBits.ViewChannel]
                        },
                        {
                            id: client.user.id,
                            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                        }
                    ]
                });
                console.log('\x1b[32m✅ Đã tạo kênh relay bí mật!\x1b[0m');
            } catch (err) {
                console.log('\x1b[31m❌ Không thể tạo kênh relay: ' + err.message + '\x1b[0m');
                process.exit(1);
            }
        }

        console.log('\x1b[36m⏳ Đang yêu cầu dữ liệu từ Host...\x1b[0m');
        await relayChannel.send('[CMD_REQUEST] STATUS');
    });

    client.on('messageCreate', async (message) => {
        if (message.channel.id !== relayChannel?.id) return;
        if (message.author.id !== client.user.id) return;
        if (!message.content.startsWith('[CMD_RESPONSE]')) return;

        const content = message.content;

        if (content.startsWith('[CMD_RESPONSE] STATUS')) {
            try {
                const jsonStr = content.split('```json\n')[1].split('\n```')[0];
                currentPayload = JSON.parse(jsonStr);
                inputState = 'MENU';
                drawPanel(currentPayload);
            } catch (err) {
                console.log('\x1b[31m❌ Lỗi phân tích dữ liệu: ' + err.message + '\x1b[0m');
            }
        }
        else if (content.startsWith('[CMD_RESPONSE] RELOAD')) {
            console.log(`\n\x1b[32mPhản hồi từ Host: ${content.split('\n')[1]}\x1b[0m`);
            setTimeout(() => {
                relayChannel.send('[CMD_REQUEST] STATUS');
            }, 2000);
        }
        else if (content.startsWith('[CMD_RESPONSE] BROADCAST')) {
            console.log(`\n\x1b[32mPhản hồi từ Host: ${content.split('\n')[1]}\x1b[0m`);
            setTimeout(() => {
                inputState = 'MENU';
                drawPanel(currentPayload);
            }, 2000);
        }
        else if (content.startsWith('[CMD_RESPONSE] UPLOAD')) {
            console.log(`\n\x1b[32mPhản hồi từ Host: ${content.split('\n')[1]}\x1b[0m`);
            setTimeout(() => {
                inputState = 'MENU';
                drawPanel(currentPayload);
            }, 2500);
        }
    });

    rl.on('line', (line) => {
        const input = line.trim();

        if (inputState === 'WAIT_CHANNEL') {
            announceChannelId = input;
            if (announceChannelId.toLowerCase() === 'cancel') {
                inputState = 'MENU';
                drawPanel(currentPayload);
                return;
            }
            console.log(`\x1b[36mNhập nội dung thông báo (hỗ trợ \\n để xuống dòng, gõ 'cancel' để hủy):\x1b[0m`);
            inputState = 'WAIT_MSG';
            return;
        }

        if (inputState === 'WAIT_UPLOAD_PATH') {
            if (input.toLowerCase() === 'cancel') {
                inputState = 'MENU';
                drawPanel(currentPayload);
                return;
            }
            
            const uploadPath = input;
            const localPath = path.join(__dirname, '..', uploadPath);
            
            if (!fs.existsSync(localPath) || !fs.statSync(localPath).isFile()) {
                console.log(`\x1b[31m❌ File không tồn tại hoặc không hợp lệ: ${localPath}\x1b[0m`);
                console.log(`\x1b[36mNhập lại đường dẫn (hoặc 'cancel'):\x1b[0m`);
                return;
            }

            console.log(`\n\x1b[33m⏳ Đang đẩy file ${uploadPath} lên Host...\x1b[0m`);
            inputState = 'WAIT_RESPONSE';
            
            relayChannel.send({
                content: `[CMD_REQUEST] UPLOAD|${uploadPath}`,
                files: [{ attachment: localPath, name: 'upload.txt' }]
            }).catch(err => {
                console.log(`\x1b[31m❌ Lỗi khi gửi file: ${err.message}\x1b[0m`);
                setTimeout(() => {
                    inputState = 'MENU';
                    drawPanel(currentPayload);
                }, 2500);
            });
            return;
        }

        if (inputState === 'WAIT_MSG') {
            if (input.toLowerCase() === 'cancel') {
                inputState = 'MENU';
                drawPanel(currentPayload);
                return;
            }
            const msg = line;
            relayChannel.send(`[CMD_REQUEST] BROADCAST|${announceChannelId}|${msg}`);
            inputState = 'WAIT_RESPONSE';
            console.log(`\n\x1b[36m⏳ Đang gửi yêu cầu lên Host...\x1b[0m`);
            return;
        }

        if (inputState === 'MENU') {
            switch (input) {
                case '1':
                    inputState = 'WAIT_RESPONSE';
                    console.log(`\n\x1b[36m⏳ Đang yêu cầu dữ liệu mới từ Host...\x1b[0m`);
                    relayChannel.send('[CMD_REQUEST] STATUS');
                    break;
                case '2':
                    inputState = 'WAIT_RESPONSE';
                    console.log(`\n\x1b[33m⏳ Đang gửi lệnh Reload lên Host...\x1b[0m`);
                    relayChannel.send('[CMD_REQUEST] RELOAD');
                    break;
                case '3':
                    console.log(`\n\x1b[36mNhập ID của kênh muốn gửi thông báo (gõ 'cancel' để hủy):\x1b[0m`);
                    inputState = 'WAIT_CHANNEL';
                    break;
                case '4':
                    console.log(`\n\x1b[33m⏳ Đang dọn dẹp tin nhắn trong kênh Relay...\x1b[0m`);
                    relayChannel.messages.fetch({ limit: 100 }).then(messages => {
                        messages.forEach(m => m.delete().catch(()=>{}));
                        console.log(`\x1b[32m✅ Đã gửi lệnh xóa tin nhắn!\x1b[0m`);
                        setTimeout(() => drawPanel(currentPayload), 2000);
                    });
                    break;
                case '5':
                    console.log(`\n\x1b[32m👋 Tạm biệt!\x1b[0m`);
                    process.exit(0);
                    break;
                case '6':
                    console.log(`\n\x1b[36mNhập đường dẫn TƯƠNG ĐỐI của file cần upload (vd: \x1b[1msrc/commands/general/ping.js\x1b[0m\x1b[36m)\x1b[0m`);
                    console.log(`\x1b[36m(Gõ 'cancel' để hủy):\x1b[0m`);
                    inputState = 'WAIT_UPLOAD_PATH';
                    break;
                default:
                    if (currentPayload) drawPanel(currentPayload);
                    break;
            }
        }
    });

    client.login(token).catch(err => {
        console.log('\x1b[31m❌ Token không hợp lệ: ' + err.message + '\x1b[0m');
        fs.unlinkSync(configPath);
        process.exit(1);
    });
}

start();
