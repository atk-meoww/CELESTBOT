const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

const SYMBOLS = ['bầu', 'cua', 'tôm', 'cá', 'gà', 'nai'];

module.exports = {
    name: 'baucua',
    description: 'Chơi Bầu Cua',
    category: 'Casino',
    async run(client, message, args) {
        const bet = parseInt(args[0]);
        const choice = args[1]?.toLowerCase();
        
        if (!bet || bet <= 0 || isNaN(bet)) return message.reply('Vui lòng nhập số tiền cược hợp lệ!');
        if (!SYMBOLS.includes(choice)) return message.reply(`Vui lòng chọn 1 trong: ${SYMBOLS.join(', ')}`);

        let userEco = await Economy.findOne({ where: { userId: message.author.id  } });
        if (!userEco || userEco.money < bet) return message.reply('Bạn không đủ tiền!');

        userEco.money -= bet;

        const results = [
            SYMBOLS[Math.floor(Math.random() * 6)],
            SYMBOLS[Math.floor(Math.random() * 6)],
            SYMBOLS[Math.floor(Math.random() * 6)]
        ];

        const matches = results.filter(r => r === choice).length;
        let winAmount = 0;
        
        if (matches > 0) {
            winAmount = bet + (bet * matches);
            userEco.money += winAmount;
        }
        await userEco.save();

        const embed = new EmbedBuilder()
            .setTitle('🎲 Kết quả Bầu Cua')
            .setDescription(`Kết quả: **${results.join(', ')}**\nBạn chọn: **${choice}**\n\n${matches > 0 ? `🎉 Bạn thắng **${winAmount - bet}** coins!` : '💀 Bạn đã thua cược.'}`)
            .setColor(matches > 0 ? 'Green' : 'Red');

        await message.reply({ embeds: [embed] });
    }
};
