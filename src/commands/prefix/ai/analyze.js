const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'analyze',
    description: 'Phân tích ảnh/văn bản',
    category: 'ai',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Phân tích ảnh/văn bản')
                .setDescription('Lệnh analyze đang được phát triển.')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh này.');
        }
    }
};
