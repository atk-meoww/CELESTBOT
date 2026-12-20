const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'xocdia',
    description: 'Chơi Xóc Đĩa',
    category: 'Casino',
    async run(client, message, args) {
        const bet = parseInt(args[0]);
        const choice = args[1]?.toLowerCase();
        
        if (!bet || bet <= 0 || isNaN(bet)) return message.reply('Vui lòng nhập số tiền cược hợp lệ!');
        if (!['chẵn', 'lẻ'].includes(choice)) return message.reply(`Vui lòng chọn 'chẵn' hoặc 'lẻ'`);

        let userEco = await Economy.findOne({ where: { userId: message.author.id  } });
        if (!userEco || userEco.money < bet) return message.reply('Bạn không đủ tiền!');

        userEco.money -= bet;

        const coins = [
            Math.random() > 0.5 ? 1 : 0,
            Math.random() > 0.5 ? 1 : 0,
            Math.random() > 0.5 ? 1 : 0,
            Math.random() > 0.5 ? 1 : 0
        ];
        const redCount = coins.reduce((a, b) => a + b, 0);
        const result = (redCount % 2 === 0) ? 'chẵn' : 'lẻ';
        const win = result === choice;

        if (win) {
            userEco.money += bet * 2;
        }
        await userEco.save();

        const faces = coins.map(c => c ? '🔴' : '⚪').join(' ');

        const embed = new EmbedBuilder()
            .setTitle('🎲 Kết quả Xóc Đĩa')
            .setDescription(`Kết quả: **${faces}**\nĐó là: **${result.toUpperCase()}**\n\n${win ? `🎉 Bạn thắng **${bet}** coins!` : '💀 Bạn đã thua cược.'}`)
            .setColor(win ? 'Green' : 'Red');

        await message.reply({ embeds: [embed] });
    }
};
