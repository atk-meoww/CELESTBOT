const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'Economy',
    data: new SlashCommandBuilder()
        .setName('transfer')
        .setDescription('Chuyển tiền cho người khác')
        .addUserOption(option => option.setName('target').setDescription('Người nhận').setRequired(true))
        .addIntegerOption(option => option.setName('amount').setDescription('Số tiền').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('target');
            const amount = interaction.options.getInteger('amount');
            const user = interaction.user;
            
            if (amount <= 0) return interaction.editReply('Số tiền không hợp lệ.');
            if (target.id === user.id) return interaction.editReply('Bạn không thể chuyển tiền cho chính mình.');

            let userEco = await Economy.findOne({ where: { userId: user.id  } });
            if (!userEco || userEco.money < amount) {
                return interaction.editReply('Bạn không có đủ tiền.');
            }

            let targetEco = await Economy.findOne({ where: { userId: target.id  } });
            if (!targetEco) {
                targetEco = new Economy({ userId: target.id, money: amount, bank: 0 });
            } else {
                targetEco.money += amount;
            }
            
            userEco.money -= amount;
            
            await userEco.save();
            await targetEco.save();

            const embed = new EmbedBuilder()
                .setTitle('Chuyển Tiền Thành Công')
                .setDescription(`Bạn đã chuyển **${amount}** đồng cho ${target}.`)
                .setColor('Blue');

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply('Đã có lỗi xảy ra.');
        }
    },
};