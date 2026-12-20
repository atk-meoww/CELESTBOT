const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'tax',
    description: 'Xem thuế',
    category: 'economy',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Xem thuế')
                .setDescription('Chức năng **tax** đang được phát triển!')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    }
};
