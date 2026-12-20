const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'security',
    data: new SlashCommandBuilder()
        .setName('securitylog')
        .setDescription('Xem log bảo mật'),
    async execute(interaction, client) {
        await interaction.deferReply();
        try {
            const embed = new EmbedBuilder()
                .setTitle('Xem log bảo mật')
                .setDescription('Lệnh đang được phát triển.')
                .setColor('Random');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Có lỗi xảy ra khi thực hiện lệnh này.' });
        }
    }
};
