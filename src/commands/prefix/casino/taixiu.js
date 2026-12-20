const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'taixiu',
    description: 'Chơi Tài Xỉu',
    category: 'Casino',
    async run(client, message, args) {
        const bet = parseInt(args[0]);
        const choice = args[1]?.toLowerCase();
        
        if (!bet || bet <= 0 || isNaN(bet)) return message.reply('Vui lòng nhập số tiền cược hợp lệ!');
        if (!['tài', 'xỉu'].includes(choice)) return message.reply(`Vui lòng chọn 'tài' hoặc 'xỉu'`);

        let userEco = await Economy.findOne({ where: { userId: message.author.id  } });
        if (!userEco || userEco.money < bet) return message.reply('Bạn không đủ tiền!');

        userEco.money -= bet;

        const dice = [
            Math.floor(Math.random() * 6) + 1,
            Math.floor(Math.random() * 6) + 1,
            Math.floor(Math.random() * 6) + 1
        ];
        const total = dice.reduce((a, b) => a + b, 0);
        const result = total >= 11 ? 'tài' : 'xỉu';
        const win = result === choice;

        if (win) {
            userEco.money += bet * 2;
        }
        await userEco.save();

        const embed = new EmbedBuilder()
            .setTitle('🎲 Kết quả Tài Xỉu')
            .setDescription(`Xúc xắc: **${dice.join(', ')}** (Tổng: ${total})\nKết quả: **${result.toUpperCase()}**\n\n${win ? `🎉 Bạn thắng **${bet}** coins!` : '💀 Bạn đã thua cược.'}`)
            .setColor(win ? 'Green' : 'Red');

        await message.reply({ embeds: [embed] });
    }
};
