const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'sell',
    description: 'Bán vật phẩm',
    category: 'economy',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Bán vật phẩm')
                .setDescription('Chức năng **sell** đang được phát triển!')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    }
};
