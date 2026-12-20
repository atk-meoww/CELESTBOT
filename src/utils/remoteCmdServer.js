const os = require('os');
const { version } = require('discord.js');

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

function initRemoteCmdServer(mainClient, clientsObject) {
    if (!mainClient) return;

    mainClient.on('messageCreate', async (message) => {
        if (message.channel.name !== 'remote-cmd-relay') return;
        if (message.author.id !== mainClient.user.id) return;
        if (!message.content.startsWith('[CMD_REQUEST]')) return;

        const args = message.content.split(' ');
        let cmd = args[1];
        if (cmd && cmd.includes('|')) {
            cmd = cmd.split('|')[0];
        }

        if (cmd === 'STATUS') {
            const botData = [];
            for (let i = 1; i <= 15; i++) {
                const client = clientsObject[`client${i === 1 ? '' : i}`];
                if (client && client.isReady()) {
                    const rawName = client.user.username; 
                    botData.push({
                        id: i,
                        name: rawName.substring(0, 22) || 'Unknown',
                        ping: client.ws.ping,
                        guilds: client.guilds.cache.size,
                        users: client.users.cache.size,
                        status: 'online'
                    });
                } else {
                    botData.push({
                        id: i,
                        status: 'offline'
                    });
                }
            }

            const payload = {
                ram: getMemoryUsage(),
                uptime: formatUptime(process.uptime() * 1000),
                djsVersion: version,
                bots: botData
            };

            await message.channel.send({
                content: `[CMD_RESPONSE] STATUS\n\`\`\`json\n${JSON.stringify(payload)}\n\`\`\``
            }).catch(() => {});
        } 
        else if (cmd === 'RELOAD') {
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
                    const client = clientsObject[`client${i === 1 ? '' : i}`];
                    if (client) {
                        if (client.commands) client.commands.clear();
                        if (client.aliases) client.aliases.clear();
                        if (client.rawTriggers) client.rawTriggers.clear();
                    }
                }
                
                const { loadCommands } = require('../handlers/commandHandler');
                loadCommands(
                    clientsObject.client, clientsObject.client2, clientsObject.client3, clientsObject.client4, clientsObject.client5,
                    clientsObject.client6, clientsObject.client7, clientsObject.client8, clientsObject.client9, clientsObject.client10,
                    clientsObject.client11, clientsObject.client12, clientsObject.client13, clientsObject.client14, clientsObject.client15
                );
                
                await message.channel.send('[CMD_RESPONSE] RELOAD\nSUCCESS').catch(() => {});
            } catch (err) {
                await message.channel.send(`[CMD_RESPONSE] RELOAD\nERROR: ${err.message}`).catch(() => {});
            }
        }
        else if (cmd === 'BROADCAST') {
            const parts = message.content.substring('[CMD_REQUEST] BROADCAST|'.length).split('|');
            if (parts.length >= 2) {
                const channelId = parts.shift();
                const msgContent = parts.join('|');
                
                const targetChannel = mainClient.channels.cache.get(channelId);
                if (!targetChannel) {
                    await message.channel.send(`[CMD_RESPONSE] BROADCAST\nERROR: Không tìm thấy kênh ${channelId}`).catch(() => {});
                } else {
                    try {
                        await targetChannel.send(msgContent.replace(/\\n/g, '\n'));
                        await message.channel.send(`[CMD_RESPONSE] BROADCAST\nSUCCESS`).catch(() => {});
                    } catch (err) {
                        await message.channel.send(`[CMD_RESPONSE] BROADCAST\nERROR: ${err.message}`).catch(() => {});
                    }
                }
            }
        }
        else if (cmd === 'UPLOAD') {
            const relativePath = message.content.substring('[CMD_REQUEST] UPLOAD|'.length).trim();
            if (!relativePath || relativePath.includes('..')) {
                return message.channel.send(`[CMD_RESPONSE] UPLOAD\nERROR: Đường dẫn không hợp lệ hoặc chứa ký tự cấm!`).catch(() => {});
            }

            const attachment = message.attachments.first();
            if (!attachment) {
                return message.channel.send(`[CMD_RESPONSE] UPLOAD\nERROR: Không tìm thấy file đính kèm!`).catch(() => {});
            }

            try {
                const fs = require('fs');
                const path = require('path');
                const targetPath = path.join(__dirname, '..', '..', relativePath);
                
                const response = await fetch(attachment.url);
                const arrayBuffer = await response.arrayBuffer();
                const bufferData = Buffer.from(arrayBuffer);
                
                const dir = path.dirname(targetPath);
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                }

                fs.writeFileSync(targetPath, bufferData);
                await message.channel.send(`[CMD_RESPONSE] UPLOAD\nSUCCESS: Đã ghi đè file ${relativePath}`).catch(() => {});
            } catch (err) {
                await message.channel.send(`[CMD_RESPONSE] UPLOAD\nERROR: ${err.message}`).catch(() => {});
            }
        }
    });
}

module.exports = { initRemoteCmdServer };
