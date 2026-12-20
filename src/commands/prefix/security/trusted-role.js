const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'trusted-role',
    description: 'Quản lý role đáng tin cậy',
    category: 'security',
    async run(client, message, args) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Quản lý role đáng tin cậy')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
