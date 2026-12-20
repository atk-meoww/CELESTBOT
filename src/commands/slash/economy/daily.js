const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'Economy',
    data: new SlashCommandBuilder()
        .setName('daily')
        .setDescription('Nhận phần thưởng điểm danh hàng ngày'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const user = interaction.user;
            const amount = 1000;
            
            let eco = await Economy.findOne({ where: { userId: user.id  } });
            if (!eco) {
                eco = new Economy({ userId: user.id, money: amount, bank: 0, lastDaily: new Date() });
            } else {
                eco.money += amount;
                eco.lastDaily = new Date();
            }
            await eco.save();

            const embed = new EmbedBuilder()
                .setTitle('Điểm Danh Hàng Ngày')
                .setDescription(`Bạn đã nhận được **${amount}** đồng phần thưởng hàng ngày!`)
                .setColor('Gold');

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply('Đã có lỗi xảy ra.');
        }
    },
};