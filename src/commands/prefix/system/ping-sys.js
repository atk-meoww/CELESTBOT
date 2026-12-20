const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ping-sys',
    description: 'Ping chi tiết hệ thống (WS, API, DB)',
    category: 'System',
    async run(client, message, args) {
        const start = Date.now();
        const msg = await message.reply('Đang kiểm tra ping...');
        const apiLatency = Date.now() - start;
        const wsPing = client.ws.ping;
        
        let dbPing = -1;
        try {
            const { sequelize } = require('../../../models');
            if (sequelize) {
                const dbStart = Date.now();
                await sequelize.authenticate();
                dbPing = Date.now() - dbStart;
            }
        } catch (e) {
            console.error('DB Ping error', e);
        }

        const embed = new EmbedBuilder()
            .setTitle('Ping hệ thống')
            .setColor('Green')
            .addFields(
                { name: 'WebSocket Heartbeat', value: `${wsPing}ms`, inline: true },
                { name: 'API Latency', value: `${apiLatency}ms`, inline: true },
                { name: 'Database Ping', value: dbPing !== -1 ? `${dbPing}ms` : 'Không xác định', inline: true }
            )
            .setTimestamp();
        
        await msg.edit({ content: null, embeds: [embed] });
    }
};