const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'Economy',
    data: new SlashCommandBuilder()
        .setName('balance')
        .setDescription('Xem số dư của bạn hoặc người khác')
        .addUserOption(option => option.setName('target').setDescription('Người cần xem').setRequired(false)),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('target') || interaction.user;
            
            let eco = await Economy.findOne({ where: { userId: target.id  } });
            if (!eco) {
                eco = { money: 0, bank: 0 };
            }

            const embed = new EmbedBuilder()
                .setTitle(`Tài Khoản của ${target.username}`)
                .addFields(
                    { name: 'Tiền mặt', value: `${eco.money} đồng`, inline: true },
                    { name: 'Ngân hàng', value: `${eco.bank} đồng`, inline: true }
                )
                .setColor('Aqua');

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply('Đã có lỗi xảy ra.');
        }
    },
};