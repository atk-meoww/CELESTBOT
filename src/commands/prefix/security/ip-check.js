const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ip-check',
    description: 'Kiểm tra IP đáng ngờ',
    category: 'security',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Kiểm tra IP đáng ngờ')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
