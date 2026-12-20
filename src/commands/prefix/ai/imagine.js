const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'imagine',
    description: 'Tạo ảnh bằng AI',
    category: 'ai',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Tạo ảnh bằng AI')
                .setDescription('Lệnh imagine đang được phát triển.')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh này.');
        }
    }
};
