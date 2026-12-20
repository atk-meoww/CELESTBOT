const { SlashCommandBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('password')
        .setDescription('Tạo mật khẩu ngẫu nhiên')
        .addIntegerOption(option => option.setName('length').setDescription('Độ dài (8-32)').setRequired(true)),
    async execute(interaction) {
        let length = interaction.options.getInteger('length');
        if (length < 8) length = 8;
        if (length > 32) length = 32;
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let pass = '';
        for (let i = 0; i < length; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
        await interaction.reply({ content: `Mật khẩu của bạn: ||${pass}||`, ephemeral: true });
    }
};