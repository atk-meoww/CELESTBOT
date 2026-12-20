const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'ranking',
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Hạng của bạn'),
    async execute(interactionOrMessage) {
        try {
            const isSlash = typeof interactionOrMessage.deferReply === 'function';
            const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;

            if (isSlash) await interactionOrMessage.deferReply();
            
            let eco = await Economy.findOne({ where: { userId: user.id  } });
            if(!eco) eco = new Economy({userId: user.id, money:0, bank:0});
            
            const embed = new EmbedBuilder()
                .setTitle('Hạng của bạn')
                .setDescription('Chức năng **rank** đã được cập nhật logic nền tảng Economy. Sẽ hoàn thiện thêm!')
                .setColor('Random');
                
            if (isSlash) {
                await interactionOrMessage.editReply({ embeds: [embed] });
            } else {
                await interactionOrMessage.reply({ embeds: [embed] });
            }
        } catch(error) {
            console.error(error);
            const isSlash = typeof interactionOrMessage.deferReply === 'function';
            if (isSlash) {
                if (interactionOrMessage.deferred) await interactionOrMessage.editReply('Có lỗi xảy ra!');
                else await interactionOrMessage.reply('Có lỗi xảy ra!');
            } else {
                interactionOrMessage.reply('Có lỗi xảy ra!');
            }
        }
    }
};
