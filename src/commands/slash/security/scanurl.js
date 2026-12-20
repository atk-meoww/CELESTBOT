const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('scanurl')
        .setDescription('Kiểm tra URL xem có an toàn không')
        .addStringOption(opt => opt.setName('url').setDescription('URL cần kiểm tra').setRequired(true)),
    async execute(interaction) {
        const urlStr = interaction.options.getString('url');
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
            
        await interaction.reply({ embeds: [embed] });
    }
};
