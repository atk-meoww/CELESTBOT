const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'security',
    data: new SlashCommandBuilder()
        .setName('ip-check')
        .setDescription('Kiểm tra IP đáng ngờ'),
    async execute(interaction, client) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Kiểm tra IP đáng ngờ')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
