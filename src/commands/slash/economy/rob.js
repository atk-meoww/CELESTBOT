const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'Economy',
    data: new SlashCommandBuilder()
        .setName('rob')
        .setDescription('Ăn trộm tiền của người khác')
        .addUserOption(option => option.setName('target').setDescription('Người muốn trộm').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('target');
            const user = interaction.user;
            
            if (target.id === user.id) return interaction.editReply('Bạn không thể ăn trộm của chính mình.');

            let targetEco = await Economy.findOne({ where: { userId: target.id  } });
            if (!targetEco || targetEco.money < 100) {
                return interaction.editReply('Người này không có đủ tiền để trộm (ít nhất 100 đồng).');
            }

            const success = Math.random() > 0.5;
            let userEco = await Economy.findOne({ where: { userId: user.id  } });
            if (!userEco) userEco = new Economy({ userId: user.id, money: 0, bank: 0 });

            if (success) {
                const stolen = Math.floor(Math.random() * (targetEco.money * 0.3));
                targetEco.money -= stolen;
                userEco.money += stolen;
                
                await targetEco.save();
                await userEco.save();

                const embed = new EmbedBuilder()
                    .setTitle('Ăn Trộm Thành Công')
                    .setDescription(`Bạn đã trộm thành công **${stolen}** đồng từ ${target}.`)
                    .setColor('Green');
                await interaction.editReply({ embeds: [embed] });
            } else {
                const fine = 200;
                userEco.money = Math.max(0, userEco.money - fine);
                await userEco.save();

                const embed = new EmbedBuilder()
                    .setTitle('Ăn Trộm Thất Bại')
                    .setDescription(`Bạn đã bị bắt và bị phạt **${fine}** đồng.`)
                    .setColor('Red');
                await interaction.editReply({ embeds: [embed] });
            }
        } catch (error) {
            console.error(error);
            await interaction.editReply('Đã có lỗi xảy ra.');
        }
    },
};