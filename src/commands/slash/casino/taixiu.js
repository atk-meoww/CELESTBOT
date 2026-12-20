const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('taixiu')
        .setDescription('Chơi Tài Xỉu')
        .addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược').setRequired(true))
        .addStringOption(option => 
            option.setName('choice')
                .setDescription('Chọn Tài hoặc Xỉu')
                .setRequired(true)
                .addChoices(
                    { name: 'Tài (11-18)', value: 'tài' },
                    { name: 'Xỉu (3-10)', value: 'xỉu' }
                )),
    async execute(interaction) {
        await interaction.deferReply();
        const bet = interaction.options.getInteger('bet');
        const choice = interaction.options.getString('choice');
        if (bet <= 0) return interaction.editReply('Tiền cược phải lớn hơn 0!');

        let userEco = await Economy.findOne({ where: { userId: interaction.user.id  } });
        if (!userEco || userEco.money < bet) return interaction.editReply('Bạn không đủ tiền!');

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

        await interaction.editReply({ embeds: [embed] });
    }
};