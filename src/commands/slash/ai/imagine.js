const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'ai',
    data: new SlashCommandBuilder()
        .setName('imagine')
        .setDescription('Tạo ảnh bằng AI'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Tạo ảnh bằng AI')
                .setDescription('Lệnh imagine đang được phát triển.')
                .setColor('Random');
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.', ephemeral: true });
        }
    }
};
