const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('keno')
        .setDescription('Chơi Keno (chọn 5 số)')
        .addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược').setRequired(true))
        .addStringOption(option => option.setName('numbers').setDescription('5 số cách nhau bằng dấu phẩy (vd: 1,12,34,56,80)').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        const bet = interaction.options.getInteger('bet');
        const numStr = interaction.options.getString('numbers');
        
        if (bet <= 0) return interaction.editReply('Tiền cược phải lớn hơn 0!');

        const choices = numStr.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n) && n >= 1 && n <= 80);
        if (choices.length !== 5) return interaction.editReply('Vui lòng nhập đúng 5 số hợp lệ (từ 1 đến 80), cách nhau bằng dấu phẩy.');
        if (new Set(choices).size !== 5) return interaction.editReply('Các số không được trùng nhau!');

        let userEco = await Economy.findOne({ where: { userId: interaction.user.id  } });
        if (!userEco || userEco.money < bet) return interaction.editReply('Bạn không đủ tiền!');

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

        await interaction.editReply({ embeds: [embed] });
    }
};
