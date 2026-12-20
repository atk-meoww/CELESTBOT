const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('base64')
        .setDescription('Mã hóa/Giải mã Base64')
        .addStringOption(option => option.setName('action').setDescription('encode/decode').addChoices({name: 'Encode', value: 'encode'}, {name: 'Decode', value: 'decode'}).setRequired(true))
        .addStringOption(option => option.setName('text').setDescription('Văn bản').setRequired(true)),
    async execute(interaction) {
        const action = interaction.options.getString('action');
        const text = interaction.options.getString('text');
        const result = action === 'encode' ? Buffer.from(text).toString('base64') : Buffer.from(text, 'base64').toString('utf8');
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`Base64 ${action}`).setDescription(result).setColor('Random')] });
    }
};