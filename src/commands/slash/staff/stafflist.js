const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    category: 'Staff',
    data: new SlashCommandBuilder()
        .setName('stafflist')
        .setDescription('Danh sách nhân sự')
        .addUserOption(option => option.setName('user').setDescription('Nhân viên').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    async execute(interaction) {
        await interaction.deferReply();
        try {
            const target = interaction.options.getUser('user') || interaction.user;
            let record = await StaffRecord.findOne({ where: { guildId: interaction.guild.id, userId: target.id } });
            const embed = new EmbedBuilder()
                .setTitle('Danh sách nhân sự')
                .setDescription('Hiển thị tất cả nhân viên. (User: ' + target.tag + ')')
                .addFields(
                    { name: 'Nhân viên', value: '<@' + target.id + '>', inline: true },
                    { name: 'Trạng thái', value: record ? 'Có hồ sơ' : 'Chưa có hồ sơ', inline: true }
                )
                .setColor('#2ECC71')
                .setTimestamp();
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Đã xảy ra lỗi khi xài lệnh này vui lòng thử lại sau.' });
        }
    }
};
