const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    category: 'economy',
    data: new SlashCommandBuilder()
        .setName('pay')
        .setDescription('Thanh toán hóa đơn'),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const embed = new EmbedBuilder()
                .setTitle('Thanh toán hóa đơn')
                .setDescription('Chức năng **pay** đang được phát triển!')
                .setColor('Random');
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            if (interaction.deferred || interaction.replied) await interaction.editReply({ content: 'Có lỗi xảy ra!' });
            else await interaction.reply({ content: 'Có lỗi xảy ra!', ephemeral: true });
        }
    }
};
