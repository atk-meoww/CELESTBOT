const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'pay',
    description: 'Thanh toán hóa đơn',
    category: 'economy',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Thanh toán hóa đơn')
                .setDescription('Chức năng **pay** đang được phát triển!')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    }
};
