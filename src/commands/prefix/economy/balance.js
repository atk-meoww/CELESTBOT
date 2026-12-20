const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'balance',
    description: 'Xem số dư của bạn hoặc người khác',
    category: 'Economy',
    async run(client, message, args) {
        try {
            const target = message.mentions.users.first() || message.author;
            
            let eco = await Economy.findOne({ where: { userId: target.id  } });
            if (!eco) {
                eco = { money: 0, bank: 0 };
            }

            const embed = new EmbedBuilder()
                .setTitle(`Tài Khoản của ${target.username}`)
                .addFields(
                    { name: 'Tiền mặt', value: `${eco.money} đồng`, inline: true },
                    { name: 'Ngân hàng', value: `${eco.bank} đồng`, inline: true }
                )
                .setColor('Aqua');

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã có lỗi xảy ra.');
        }
    },
};
