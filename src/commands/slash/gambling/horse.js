const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'gambling',
    data: new SlashCommandBuilder()
        .setName('horse')
        .setDescription('Đua ngựa')
        .addIntegerOption(option => option.setName('amount').setDescription('Tiền cược').setRequired(true))
        .addIntegerOption(option => option.setName('horse').setDescription('Chọn ngựa 1-5').setRequired(true).setMinValue(1).setMaxValue(5)),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const amount = interaction.options.getInteger('amount');
            const horse = interaction.options.getInteger('horse');
            let eco = await Economy.findOne({ where: { userId: interaction.user.id  } });
            if(!eco) eco = new Economy({userId: interaction.user.id, money:0, bank:0});
            if(amount <= 0 || eco.money < amount) return interaction.editReply('Không đủ tiền!');
            
            const winner = Math.floor(Math.random() * 5) + 1;
            const win = horse === winner;
            if(win) eco.money += amount * 5;
            else eco.money -= amount;
            
            await eco.save();
            const embed = new EmbedBuilder().setTitle('🏇 Đua ngựa').setDescription(`Ngựa về nhất là số **${winner}**!
Bạn đã **${win ? 'Thắng (x5)' : 'Thua'}**!`).setColor(win ? 'Green' : 'Red');
            await interaction.editReply({ embeds: [embed] });
        } catch(e) { console.error(e); interaction.editReply('Có lỗi xảy ra!'); }
    }
};