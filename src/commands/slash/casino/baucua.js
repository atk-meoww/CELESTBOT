const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

const SYMBOLS = ['bầu', 'cua', 'tôm', 'cá', 'gà', 'nai'];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('baucua')
        .setDescription('Chơi Bầu Cua')
        .addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược').setRequired(true))
        .addStringOption(option => 
            option.setName('choice')
                .setDescription('Chọn con vật')
                .setRequired(true)
                .addChoices(
                    { name: 'Bầu', value: 'bầu' },
                    { name: 'Cua', value: 'cua' },
                    { name: 'Tôm', value: 'tôm' },
                    { name: 'Cá', value: 'cá' },
                    { name: 'Gà', value: 'gà' },
                    { name: 'Nai', value: 'nai' }
                )),
    async execute(interaction) {
        await interaction.deferReply();
        const bet = interaction.options.getInteger('bet');
        const choice = interaction.options.getString('choice');
        if (bet <= 0) return interaction.editReply('Tiền cược phải lớn hơn 0!');

        let userEco = await Economy.findOne({ where: { userId: interaction.user.id  } });
        if (!userEco || userEco.money < bet) return interaction.editReply('Bạn không đủ tiền!');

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

        await interaction.editReply({ embeds: [embed] });
    }
};