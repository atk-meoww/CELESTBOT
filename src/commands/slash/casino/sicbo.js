const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sicbo')
        .setDescription('Chơi Sic Bo')
        .addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược').setRequired(true))
        .addIntegerOption(option => option.setName('total').setDescription('Đoán tổng (3-18)').setRequired(true).setMinValue(3).setMaxValue(18)),
    async execute(interaction) {
        await interaction.deferReply();
        const bet = interaction.options.getInteger('bet');
        const choice = interaction.options.getInteger('total');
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

        await interaction.editReply({ embeds: [embed] });
    }
};
