const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'ai',
    data: new SlashCommandBuilder()
        .setName('summarize')
        .setDescription('Tóm tắt văn bản'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Tóm tắt văn bản')
                .setDescription('Lệnh summarize đang được phát triển.')
                .setColor('Random');
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.', ephemeral: true });
        }
    }
};
