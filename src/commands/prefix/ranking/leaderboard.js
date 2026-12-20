const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'leaderboard',
    description: 'Bảng xếp hạng đại gia',
    category: 'ranking',
    async run(client, message, args) {
        try {
            const top = await Economy.find().sort({ money: -1 }).limit(10);
            const embed = new EmbedBuilder().setTitle('🏆 Bảng Xếp Hạng Đại Gia').setColor('Gold');
            let desc = '';
            for(let i=0; i<top.length; i++) {
                desc += `**#${i+1}** <@${top[i].userId}>: 💵 ${top[i].money} | 🏦 ${top[i].bank}
`;
            }
            embed.setDescription(desc || 'Chưa có ai!');
            message.reply({ embeds: [embed] });
        } catch(e) { console.error(e); message.reply('Có lỗi xảy ra!'); }
    }
};