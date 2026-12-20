const { EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'keno',
    description: 'Chơi Keno (chọn 5 số)',
    category: 'Casino',
    async run(client, message, args) {
        const bet = parseInt(args[0]);
        if (!bet || bet <= 0 || isNaN(bet)) return message.reply('Vui lòng nhập số tiền cược hợp lệ!');

        const choices = args.slice(1).map(n => parseInt(n)).filter(n => !isNaN(n) && n >= 1 && n <= 80);
        if (choices.length !== 5) return message.reply('Vui lòng nhập đúng 5 số hợp lệ (từ 1 đến 80). Cú pháp: keno <bet> <n1> <n2> <n3> <n4> <n5>');
        if (new Set(choices).size !== 5) return message.reply('Các số không được trùng nhau!');

        let userEco = await Economy.findOne({ where: { userId: message.author.id  } });
        if (!userEco || userEco.money < bet) return message.reply('Bạn không đủ tiền!');

        userEco.money -= bet;

        let draw = new Set();
        while(draw.size < 20) {
            draw.add(Math.floor(Math.random() * 80) + 1);
        }
        const drawArray = Array.from(draw).sort((a,b)=>a-b);

        const matches = choices.filter(c => draw.has(c));
        const matchCount = matches.length;

        let multiplier = 0;
        if (matchCount === 3) multiplier = 3;
        else if (matchCount === 4) multiplier = 10;
        else if (matchCount === 5) multiplier = 50;

        let winAmount = 0;
        if (multiplier > 0) {
            winAmount = bet * multiplier;
            userEco.money += bet + winAmount;
        }
        await userEco.save();

        const embed = new EmbedBuilder()
            .setTitle('🎱 Kết quả Keno')
            .setDescription(`**Các số trúng thưởng (20 số):**\n${drawArray.join(', ')}\n\n**Bạn chọn:** ${choices.join(', ')}\n**Trúng:** ${matchCount} số (${matches.join(', ')||'Không có'})\n\n${multiplier > 0 ? `🎉 Bạn thắng **${winAmount}** coins (x${multiplier})!` : '💀 Bạn không thắng.'}`)
            .setColor(multiplier > 0 ? 'Green' : 'Red');

        await message.reply({ embeds: [embed] });
    }
};
