const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('xocdia')
        .setDescription('Chơi Xóc Đĩa')
        .addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược').setRequired(true))
        .addStringOption(option => 
            option.setName('choice')
                .setDescription('Chọn Chẵn hoặc Lẻ')
                .setRequired(true)
                .addChoices(
                    { name: 'Chẵn', value: 'chẵn' },
                    { name: 'Lẻ', value: 'lẻ' }
                )),
    async execute(interaction) {
        await interaction.deferReply();
        const bet = interaction.options.getInteger('bet');
        const choice = interaction.options.getString('choice');
        if (bet <= 0) return interaction.editReply('Tiền cược phải lớn hơn 0!');

        let userEco = await Economy.findOne({ where: { userId: interaction.user.id  } });
        if (!userEco || userEco.money < bet) return interaction.editReply('Bạn không đủ tiền!');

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

        await interaction.editReply({ embeds: [embed] });
    }
};
