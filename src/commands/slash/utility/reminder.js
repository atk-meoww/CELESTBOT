const { SlashCommandBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('reminder')
        .setDescription('Đặt lời nhắc')
        .addIntegerOption(option => option.setName('minutes').setDescription('Số phút').setRequired(true))
        .addStringOption(option => option.setName('message').setDescription('Lời nhắc').setRequired(true)),
    async execute(interaction) {
        const mins = interaction.options.getInteger('minutes');
        const msg = interaction.options.getString('message');
        await interaction.reply(`Sẽ nhắc bạn sau ${mins} phút.`);
        setTimeout(() => interaction.user.send(`Lời nhắc: ${msg}`).catch(() => {}), mins * 60000);
    }
};