const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'translate-ai',
    description: 'Dịch thuật AI',
    category: 'ai',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Dịch thuật AI')
                .setDescription('Lệnh translate-ai đang được phát triển.')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh này.');
        }
    }
};
