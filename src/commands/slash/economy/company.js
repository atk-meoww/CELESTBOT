const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'economy',
    data: new SlashCommandBuilder()
        .setName('company')
        .setDescription('Quản lý công ty'),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            let eco = await Economy.findOne({ where: { userId: interaction.user.id  } });
            if(!eco) eco = new Economy({userId: interaction.user.id, money:0, bank:0});
            
            const embed = new EmbedBuilder()
                .setTitle('Quản lý công ty')
                .setDescription('Chức năng **company** đã được cập nhật logic nền tảng Economy. Sẽ hoàn thiện thêm!')
                .setColor('Random');
                
            await interaction.editReply({ embeds: [embed] });
        } catch(error) {
            console.error(error);
            interaction.editReply('Có lỗi xảy ra!');
        }
    }
};
