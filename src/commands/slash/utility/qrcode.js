const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('qrcode')
        .setDescription('Tạo mã QR')
        .addStringOption(option => option.setName('text').setDescription('Văn bản/URL').setRequired(true)),
    async execute(interaction) {
        const text = interaction.options.getString('text');
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(text)}`;
        const embed = new EmbedBuilder().setTitle('Mã QR').setImage(url).setColor('White');
        await interaction.reply({ embeds: [embed] });
    }
};