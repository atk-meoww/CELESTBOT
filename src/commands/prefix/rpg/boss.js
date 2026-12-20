const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'boss',
    description: 'Đánh boss (cần nhiều người)',
    category: 'rpg',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Đánh boss')
                .setDescription('Lệnh đang được phát triển!');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    },
};
