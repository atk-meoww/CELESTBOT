const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'company',
    description: 'Quản lý công ty',
    category: 'economy',
    async run(client, message, args) {
        try {
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            
            const embed = new EmbedBuilder()
                .setTitle('Quản lý công ty')
                .setDescription('Chức năng **company** đã được cập nhật logic nền tảng Economy. Sẽ hoàn thiện thêm!')
                .setColor('Random');
                
            message.reply({ embeds: [embed] });
        } catch(error) {
            console.error(error);
            message.reply('Có lỗi xảy ra!');
        }
    }
};
