const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'sicbo',
    description: 'Chơi Sic Bo',
    category: 'Casino',
    async run(client, message, args) {
        const bet = parseInt(args[0]);
        const choice = parseInt(args[1]);
        
        if (!bet || bet <= 0 || isNaN(bet)) return message.reply('Vui lòng nhập số tiền cược hợp lệ!');
        if (!choice || isNaN(choice) || choice < 3 || choice > 18) return message.reply(`Vui lòng chọn tổng từ 3 đến 18`);

        let userEco = await Economy.findOne({ where: { userId: message.author.id  } });
        if (!userEco || userEco.money < bet) return message.reply('Bạn không đủ tiền!');

        userEco.money -= bet;

        const dice = [
            Math.floor(Math.random() * 6) + 1,
            Math.floor(Math.random() * 6) + 1,
            Math.floor(Math.random() * 6) + 1
        ];
        const total = dice.reduce((a, b) => a + b, 0);
        const win = total === choice;

        let winAmount = 0;
        if (win) {
            winAmount = bet * 50;
            userEco.money += bet + winAmount;
        }
        await userEco.save();

        const embed = new EmbedBuilder()
            .setTitle('🎲 Kết quả Sic Bo')
            .setDescription(`Xúc xắc: **${dice.join(', ')}** (Tổng: ${total})\nBạn chọn: **${choice}**\n\n${win ? `🎉 Bạn trúng mánh thắng **${winAmount}** coins!` : '💀 Bạn đã đoán sai.'}`)
            .setColor(win ? 'Green' : 'Red');

        await message.reply({ embeds: [embed] });
    }
};
