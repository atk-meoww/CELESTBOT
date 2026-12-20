const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'summarize',
    description: 'Tóm tắt văn bản',
    category: 'ai',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Tóm tắt văn bản')
                .setDescription('Lệnh summarize đang được phát triển.')
                .setColor('Random');
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh này.');
        }
    }
};
