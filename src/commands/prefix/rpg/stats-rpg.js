const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'stats-rpg',
    description: 'Xem chỉ số nhân vật',
    category: 'rpg',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Xem chỉ số nhân vật')
                .setDescription('Lệnh đang được phát triển!');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    },
};
