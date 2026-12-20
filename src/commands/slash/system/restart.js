const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('restart')
        .setDescription('Khởi động lại bot (Owner only)'),
    async execute(interaction) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (interaction.user.id !== ownerId && !ownerId.includes(interaction.user.id)) {
            return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này.', ephemeral: true });
        }
        
        const embed = new EmbedBuilder()
            .setTitle('Khởi động lại')
            .setDescription('Bot đang được khởi động lại...')
            .setColor('Red');
        
        await interaction.reply({ embeds: [embed] });
        
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    }
};