const { EmbedBuilder } = require('discord.js');
const Marriage = require('../../../models/Marriage');

module.exports = {
    name: 'couple',
    description: 'Xem thông tin tình trạng hôn nhân của bạn',
    category: 'Social',
    async run(client, message, args) {
        const marriage = await Marriage.findOne({ 
            $or: [{ userId1: message.author.id }, { userId2: message.author.id }] 
        });

        if (!marriage) return message.reply('Bạn hiện đang độc thân vui tính! 🥲');

        const partnerId = marriage.userId1 === message.author.id ? marriage.userId2 : marriage.userId1;
        const date = marriage.date ? new Date(marriage.date).toLocaleDateString('vi-VN') : 'Không rõ';

        const embed = new EmbedBuilder()
            .setTitle('💕 Tình trạng hôn nhân')
            .setDescription(`Bạn đang kết hôn với <@${partnerId}> 💍\n\nNgày cưới: **${date}**`)
            .setColor('Pink');

        await message.reply({ embeds: [embed] });
    }
};
