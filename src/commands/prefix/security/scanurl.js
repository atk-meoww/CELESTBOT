const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'scanurl',
    description: 'Kiểm tra URL xem có an toàn không',
    category: 'Security',
    async run(client, message, args) {
        if (!args[0]) return message.reply('Vui lòng nhập URL.');
        const urlStr = args[0];
        const suspiciousPatterns = ['free-nitro', 'gift-nitro', 'steam-promo', 'discord-app.com', 'dlscord.com'];
        let isSuspicious = false;
        
        for (const pattern of suspiciousPatterns) {
            if (urlStr.toLowerCase().includes(pattern)) {
                isSuspicious = true;
                break;
            }
        }
        
        const embed = new EmbedBuilder()
            .setTitle('Kết quả Scan URL')
            .setDescription(`URL: ${urlStr}\nTrạng thái: ${isSuspicious ? '🚨 Nguy hiểm (Phishing)' : '✅ An toàn'}`)
            .setColor(isSuspicious ? 'Red' : 'Green');
            
        message.reply({ embeds: [embed] });
    }
};
