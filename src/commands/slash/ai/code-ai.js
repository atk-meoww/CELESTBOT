const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'ai',
    data: new SlashCommandBuilder()
        .setName('code-ai')
        .setDescription('Sinh code bằng AI'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Sinh code bằng AI')
                .setDescription('Lệnh code-ai đang được phát triển.')
                .setColor('Random');
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.', ephemeral: true });
        }
    }
};
