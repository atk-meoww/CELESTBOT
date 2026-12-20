const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'todo',
    description: 'Danh sách việc cần làm',
    category: 'community',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Danh sách việc cần làm')
                .setDescription('Lệnh đang được phát triển!')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực hiện lệnh này.');
        }
    },
};
