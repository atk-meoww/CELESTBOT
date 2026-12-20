const { SlashCommandBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('timer')
        .setDescription('Hẹn giờ')
        .addIntegerOption(option => option.setName('seconds').setDescription('Số giây').setRequired(true)),
    async execute(interaction) {
        const secs = interaction.options.getInteger('seconds');
        await interaction.reply(`Đã hẹn giờ ${secs} giây.`);
        setTimeout(() => interaction.followUp(`<@${interaction.user.id}>, Hết giờ!`), secs * 1000);
    }
};