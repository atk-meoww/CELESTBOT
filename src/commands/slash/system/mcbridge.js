const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { initMCBridge, stopMCBridge } = require('../../../utils/mineflayerBridge');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mcbridge')
        .setDescription('Quản lý Minecraft Chat Bridge')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(subcommand =>
            subcommand
                .setName('start')
                .setDescription('Bắt đầu kết nối Bot vào máy chủ Minecraft')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('stop')
                .setDescription('Ngắt kết nối Bot khỏi máy chủ Minecraft')
        ),
    category: 'System',
    executeSlash: async (interaction, client) => {
        const subCmd = interaction.options.getSubcommand();
        
        if (subCmd === 'start') {
            await interaction.reply('🚀 Đang khởi động MC Bridge, vui lòng đợi tin nhắn thông báo ở kênh liên kết...');
            stopMCBridge();
            setTimeout(() => {
                initMCBridge(client);
            }, 1000);
        } else if (subCmd === 'stop') {
            await interaction.reply('🛑 Đang ngắt kết nối MC Bridge...');
            stopMCBridge();
        }
    }
};
