const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'securitylog',
    description: 'Xem log bảo mật',
    category: 'security',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Xem log bảo mật')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
