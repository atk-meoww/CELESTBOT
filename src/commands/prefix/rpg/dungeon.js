const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'dungeon',
    description: 'Khám phá hầm ngục',
    category: 'rpg',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Khám phá hầm ngục')
                .setDescription('Lệnh đang được phát triển!');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra!' });
        }
    },
};
