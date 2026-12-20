const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'equip',
    description: 'Trang bị vũ khí/giáp',
    category: 'rpg',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Trang bị vũ khí/giáp')
                .setDescription('Lệnh đang được phát triển!');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    },
};
