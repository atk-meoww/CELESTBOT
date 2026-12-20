const { SlashCommandBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('timestamp')
        .setDescription('Lấy timestamp hiện tại'),
    async execute(interaction) {
        const unix = Math.floor(Date.now() / 1000);
        await interaction.reply(`Timestamp: <t:${unix}:F> (\\\`<t:${unix}:F>\\\`)`);
    }
};