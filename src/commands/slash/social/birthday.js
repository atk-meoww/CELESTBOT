const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Profile = require('../../../models/Profile');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('birthday')
        .setDescription('Quản lý ngày sinh của bạn')
        .addStringOption(option => option.setName('date').setDescription('Ngày sinh (vd: 25/12/2000)').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        const date = interaction.options.getString('date');
        
        let profile = await Profile.findOne({ where: { userId: interaction.user.id  } });
        if (!profile) profile = new Profile({ userId: interaction.user.id });

        profile.birthday = date;
        await profile.save();

        const embed = new EmbedBuilder()
            .setTitle('🎂 Ngày sinh nhật')
            .setDescription(`Đã cập nhật ngày sinh của bạn thành: **${date}**`)
            .setColor('Blue');

        await interaction.editReply({ embeds: [embed] });
    }
};
