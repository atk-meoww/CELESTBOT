const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'economy',
    data: new SlashCommandBuilder()
        .setName('sell')
        .setDescription('Bán vật phẩm'),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const embed = new EmbedBuilder()
                .setTitle('Bán vật phẩm')
                .setDescription('Chức năng **sell** đang được phát triển!')
                .setColor('Random');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            if (interaction.deferred || interaction.replied) await interaction.editReply({ content: 'Có lỗi xảy ra!' });
            else await interaction.reply({ content: 'Có lỗi xảy ra!', ephemeral: true });
        }
    }
};
