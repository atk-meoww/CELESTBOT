const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Profile = require('../../../models/Profile');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bio')
        .setDescription('Cập nhật tiểu sử của bạn')
        .addStringOption(option => option.setName('text').setDescription('Nội dung tiểu sử').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        const text = interaction.options.getString('text');
        
        let profile = await Profile.findOne({ where: { userId: interaction.user.id  } });
        if (!profile) profile = new Profile({ userId: interaction.user.id });

        profile.bio = text;
        await profile.save();

        const embed = new EmbedBuilder()
            .setTitle('📝 Tiểu sử cá nhân')
            .setDescription(`Đã cập nhật tiểu sử của bạn:\n\n*${text}*`)
            .setColor('Purple');

        await interaction.editReply({ embeds: [embed] });
    }
};