const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'daily',
    description: 'Nhận phần thưởng điểm danh hàng ngày',
    category: 'Economy',
    async run(client, message, args) {
        try {
            const user = message.author;
            const amount = 1000;
            
            let eco = await Economy.findOne({ where: { userId: user.id  } });
            if (!eco) {
                eco = new Economy({ userId: user.id, money: amount, bank: 0, lastDaily: new Date() });
            } else {
                eco.money += amount;
                eco.lastDaily = new Date();
            }
            await eco.save();

            const embed = new EmbedBuilder()
                .setTitle('Điểm Danh Hàng Ngày')
                .setDescription(`Bạn đã nhận được **${amount}** đồng phần thưởng hàng ngày!`)
                .setColor('Gold');

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã có lỗi xảy ra.');
        }
    },
};
