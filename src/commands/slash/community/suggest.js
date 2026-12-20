const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'community',
    data: new SlashCommandBuilder()
        .setName('suggest')
        .setDescription('Gửi đề xuất'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Gửi đề xuất')
                .setDescription('Lệnh đang được phát triển!')
                .setColor('Random');
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Đã xảy ra lỗi khi thực hiện lệnh này.' });
        }
    },
};
