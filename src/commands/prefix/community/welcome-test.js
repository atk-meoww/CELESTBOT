const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'welcome-test',
    description: 'Test tin nhắn chào mừng',
    category: 'community',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Test tin nhắn chào mừng')
                .setDescription('Lệnh đang được phát triển!')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực hiện lệnh này.');
        }
    },
};
