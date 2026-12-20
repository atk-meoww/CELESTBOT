const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'work',
    description: 'Làm việc để kiếm tiền',
    category: 'Economy',
    async run(client, message, args) {
        try {
            const user = message.author;
            const amount = Math.floor(Math.random() * 500) + 100;
            
            let eco = await Economy.findOne({ where: { userId: user.id  } });
            if (!eco) {
                eco = new Economy({ userId: user.id, money: amount, bank: 0 });
            } else {
                eco.money += amount;
            }
            await eco.save();

            const embed = new EmbedBuilder()
                .setTitle('Làm Việc')
                .setDescription(`Bạn đã làm việc chăm chỉ và kiếm được **${amount}** đồng!`)
                .setColor('Green');

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã có lỗi xảy ra.');
        }
    },
};
