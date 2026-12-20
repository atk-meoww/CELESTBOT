const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('maintenance')
        .setDescription('Bật/tắt chế độ bảo trì (Owner only)'),
    async execute(interaction) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (interaction.user.id !== ownerId && !ownerId.includes(interaction.user.id)) {
            return interaction.reply({ content: 'Bạn không có quyền.', ephemeral: true });
        }
        
        global.maintenanceMode = !global.maintenanceMode;
        
        await interaction.reply(`Chế độ bảo trì đã được **${global.maintenanceMode ? 'BẬT' : 'TẮT'}**.`);
    }
};