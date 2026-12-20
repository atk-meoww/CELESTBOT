const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shop-rpg')
        .setDescription('Cửa hàng RPG'),
    category: 'rpg',
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Cửa hàng RPG')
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
