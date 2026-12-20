const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'Economy',
    data: new SlashCommandBuilder()
        .setName('work')
        .setDescription('Làm việc để kiếm tiền'),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const user = interaction.user;
            const amount = Math.floor(Math.random() * 500) + 100;
            
            let eco = await Economy.findOne({ where: { userId: user.id  } });
            if (!eco) {
                eco = new Economy({ userId: user.id, money: amount, bank: 0 });
            } else {
                eco.money += amount;
            }
            await eco.save();

            const embed = new EmbedBuilder()
                .setTitle('Làm Việc')
                .setDescription(`Bạn đã làm việc chăm chỉ và kiếm được **${amount}** đồng!`)
                .setColor('Green');

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply('Đã có lỗi xảy ra.');
        }
    },
};