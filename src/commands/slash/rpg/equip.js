const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('equip')
        .setDescription('Trang bị vũ khí/giáp'),
    category: 'rpg',
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const embed = new EmbedBuilder()
                .setColor('Random')
                .setTitle('Trang bị vũ khí/giáp')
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
