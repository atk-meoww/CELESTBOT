const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'lottery',
    description: 'Mua vé số',
    category: 'economy',
    async run(client, message, args) {
        try {
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            
            const embed = new EmbedBuilder()
                .setTitle('Mua vé số')
                .setDescription('Chức năng **lottery** đã được cập nhật logic nền tảng Economy. Sẽ hoàn thiện thêm!')
                .setColor('Random');
                
            message.reply({ embeds: [embed] });
        } catch(error) {
            console.error(error);
            message.reply('Có lỗi xảy ra!');
        }
    }
};
