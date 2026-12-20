const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('poll-quick')
        .setDescription('Tạo bình chọn nhanh')
        .addStringOption(option => option.setName('question').setDescription('Câu hỏi').setRequired(true)),
    async execute(interaction) {
        const q = interaction.options.getString('question');
        const embed = new EmbedBuilder().setTitle('Bình chọn').setDescription(q).setColor('Blurple');
        const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
        await msg.react('👍');
        await msg.react('👎');
    }
};