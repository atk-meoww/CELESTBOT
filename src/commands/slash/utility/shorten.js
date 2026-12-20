const { SlashCommandBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('shorten')
        .setDescription('Rút gọn link (Minh họa)')
        .addStringOption(option => option.setName('url').setDescription('URL gốc').setRequired(true)),
    async execute(interaction) {
        const url = interaction.options.getString('url');
        await interaction.reply(`Đã rút gọn (Minh họa): <${url}>`);
    }
};