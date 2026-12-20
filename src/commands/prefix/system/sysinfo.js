const { EmbedBuilder } = require('discord.js');
const os = require('os');

module.exports = {
    name: 'sysinfo',
    description: 'Hiển thị thông tin hệ thống (System Info)',
    category: 'System',
    async run(client, message, args) {
        try {
            const totalMem = os.totalmem();
            const freeMem = os.freemem();
            const usedMem = totalMem - freeMem;
            const memPercent = Math.round((usedMem / totalMem) * 100);
            
            const progressBar = '█'.repeat(Math.floor(memPercent / 10)) + '░'.repeat(10 - Math.floor(memPercent / 10));

            const embed = new EmbedBuilder()
                .setTitle('Thông tin hệ thống')
                .setColor('Blue')
                .addFields(
                    { name: 'Hostname', value: os.hostname(), inline: true },
                    { name: 'Platform', value: `${os.platform()} (${os.arch()})`, inline: true },
                    { name: 'CPU', value: os.cpus()[0].model, inline: false },
                    { name: 'Cores', value: `${os.cpus().length}`, inline: true },
                    { name: 'Uptime (OS)', value: `${Math.floor(os.uptime() / 3600)} giờ`, inline: true },
                    { name: 'Memory', value: `[${progressBar}] ${memPercent}%\n${(usedMem / 1024 / 1024 / 1024).toFixed(2)} GB / ${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`, inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã có lỗi xảy ra.');
        }
    }
};