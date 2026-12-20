const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('confession')
        .setDescription('Gửi lời thú tội ẩn danh')
        .addChannelOption(option => option.setName('channel').setDescription('Kênh gửi confession').setRequired(true))
        .addStringOption(option => option.setName('message').setDescription('Nội dung confession').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const channel = interaction.options.getChannel('channel');
        const text = interaction.options.getString('message');

        if (!channel.isTextBased()) return interaction.editReply('Vui lòng chọn một kênh văn bản.');

        const embed = new EmbedBuilder()
            .setTitle('💌 Lời Thú Tội Ẩn Danh')
            .setDescription(text)
            .setColor('Random')
            .setTimestamp();

        try {
            await channel.send({ embeds: [embed] });
            await interaction.editReply('Đã gửi confession thành công!');
        } catch (e) {
            await interaction.editReply('Không thể gửi tin nhắn đến kênh đó.');
        }
    }
};
