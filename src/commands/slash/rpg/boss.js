const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('boss')
        .setDescription('Đánh boss (cần nhiều người)'),
    category: 'rpg',
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Đánh boss')
                .setDescription('Lệnh đang được phát triển!');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            if (interaction.deferred) {
                await interaction.editReply({ content: 'Có lỗi xảy ra!' });
            } else {
                await interaction.reply({ content: 'Có lỗi xảy ra!', ephemeral: true });
            }
        }
    },
};
