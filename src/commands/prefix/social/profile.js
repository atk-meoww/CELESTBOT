const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'profile',
    description: 'Xem hồ sơ cá nhân',
    category: 'social',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder().setTitle('Hồ sơ cá nhân').setDescription('Lệnh đang được phát triển!').setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực hiện lệnh này.');
        }
    },
};
