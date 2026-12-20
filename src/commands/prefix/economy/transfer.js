const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'transfer',
    description: 'Chuyển tiền cho người khác',
    category: 'Economy',
    async run(client, message, args) {
        try {
            const target = message.mentions.users.first();
            const amount = parseInt(args[1]);
            const user = message.author;
            
            if (!target || isNaN(amount) || amount <= 0) {
                return message.reply('Cách dùng: `!transfer @user <số_tiền>`');
            }
            if (target.id === user.id) return message.reply('Bạn không thể chuyển tiền cho chính mình.');

            let userEco = await Economy.findOne({ where: { userId: user.id  } });
            if (!userEco || userEco.money < amount) {
                return message.reply('Bạn không có đủ tiền.');
            }

            let targetEco = await Economy.findOne({ where: { userId: target.id  } });
            if (!targetEco) {
                targetEco = new Economy({ userId: target.id, money: amount, bank: 0 });
            } else {
                targetEco.money += amount;
            }
            
            userEco.money -= amount;
            
            await userEco.save();
            await targetEco.save();

            const embed = new EmbedBuilder()
                .setTitle('Chuyển Tiền Thành Công')
                .setDescription(`Bạn đã chuyển **${amount}** đồng cho ${target}.`)
                .setColor('Blue');

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã có lỗi xảy ra.');
        }
    },
};
