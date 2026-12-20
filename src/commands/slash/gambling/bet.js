const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'gambling',
    data: new SlashCommandBuilder()
        .setName('bet')
        .setDescription('Đặt cược tung đồng xu')
        .addIntegerOption(option => option.setName('amount').setDescription('Số tiền cược').setRequired(true))
        .addStringOption(option => option.setName('choice').setDescription('Chọn mặt').setRequired(true).addChoices({ name: 'Ngửa (Heads)', value: 'heads' }, { name: 'Sấp (Tails)', value: 'tails' })),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const amount = interaction.options.getInteger('amount');
            const choice = interaction.options.getString('choice');
            let eco = await Economy.findOne({ where: { userId: interaction.user.id  } });
            if(!eco) eco = new Economy({userId: interaction.user.id, money:0, bank:0});
            if(amount <= 0 || eco.money < amount) return interaction.editReply('Bạn không đủ tiền hoặc số tiền không hợp lệ!');
            
            const result = Math.random() < 0.5 ? 'heads' : 'tails';
            const win = choice === result;
            if(win) eco.money += amount;
            else eco.money -= amount;
            
            await eco.save();
            const embed = new EmbedBuilder().setTitle('🪙 Tung đồng xu').setDescription(`Kết quả là **${result === 'heads' ? 'Ngửa' : 'Sấp'}**.
Bạn đã **${win ? 'Thắng' : 'Thua'}** ${amount} tiền!`).setColor(win ? 'Green' : 'Red');
            await interaction.editReply({ embeds: [embed] });
        } catch(error) {
            console.error(error);
            interaction.editReply('Có lỗi xảy ra!');
        }
    }
};