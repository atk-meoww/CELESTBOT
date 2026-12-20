const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'shop-rpg',
    description: 'Cửa hàng RPG',
    category: 'rpg',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Cửa hàng RPG')
                .setDescription('Lệnh đang được phát triển!');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    },
};
