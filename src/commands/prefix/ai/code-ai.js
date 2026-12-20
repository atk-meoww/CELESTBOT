const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'code-ai',
    description: 'Sinh code bằng AI',
    category: 'ai',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Sinh code bằng AI')
                .setDescription('Lệnh code-ai đang được phát triển.')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh này.');
        }
    }
};
