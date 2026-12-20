const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'ranking',
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Bảng xếp hạng đại gia'),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const top = await Economy.find().sort({ money: -1 }).limit(10);
            const embed = new EmbedBuilder().setTitle('🏆 Bảng Xếp Hạng Đại Gia').setColor('Gold');
            let desc = '';
            for(let i=0; i<top.length; i++) {
                desc += `**#${i+1}** <@${top[i].userId}>: 💵 ${top[i].money} | 🏦 ${top[i].bank}
`;
            }
            embed.setDescription(desc || 'Chưa có ai!');
            await interaction.editReply({ embeds: [embed] });
        } catch(e) { console.error(e); interaction.editReply('Có lỗi xảy ra!'); }
    }
};