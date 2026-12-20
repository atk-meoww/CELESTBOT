const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Marriage = require('../../../models/Marriage');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('couple')
        .setDescription('Xem thông tin tình trạng hôn nhân của bạn'),
    async execute(interaction) {
        await interaction.deferReply();
        
        const marriage = await Marriage.findOne({ 
            $or: [{ userId1: interaction.user.id }, { userId2: interaction.user.id }] 
        });

        if (!marriage) return interaction.editReply('Bạn hiện đang độc thân vui tính! 🥲');

        const partnerId = marriage.userId1 === interaction.user.id ? marriage.userId2 : marriage.userId1;
        const date = marriage.date ? new Date(marriage.date).toLocaleDateString('vi-VN') : 'Không rõ';

        const embed = new EmbedBuilder()
            .setTitle('💕 Tình trạng hôn nhân')
            .setDescription(`Bạn đang kết hôn với <@${partnerId}> 💍\n\nNgày cưới: **${date}**`)
            .setColor('Pink');

        await interaction.editReply({ embeds: [embed] });
    }
};
