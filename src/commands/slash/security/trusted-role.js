const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'security',
    data: new SlashCommandBuilder()
        .setName('trusted-role')
        .setDescription('Quản lý role đáng tin cậy'),
    async execute(interaction, client) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Quản lý role đáng tin cậy')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
