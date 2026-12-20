const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('duty')
        .setDescription('Bắt đầu hoặc kết thúc ca làm việc (Staff)'),
    async execute(interaction) {
        await interaction.deferReply();
        
        try {
            const record = await StaffRecord.findOne({
                where: { guildId: interaction.guild.id, userId: interaction.user.id }
            });

            if (!record) {
                return interaction.editReply({ content: 'Bạn không có hồ sơ nhân viên trong hệ thống.' });
            }

            if (record.isOnDuty) {
                const now = new Date();
                const diffMs = now - new Date(record.dutyStartedAt);
                const diffMins = Math.floor(diffMs / 60000);

                record.isOnDuty = false;
                record.totalDutyMinutes += diffMins;
                await record.save();

                const embed = new EmbedBuilder()
                    .setTitle('Kết thúc ca làm việc')
                    .setDescription(`Bạn đã kết thúc ca trực.\nThời gian ca này: **${diffMins} phút**.\nTổng thời gian làm việc: **${record.totalDutyMinutes} phút**.`)
                    .setColor('Red')
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] });

            } else {
                record.isOnDuty = true;
                record.dutyStartedAt = new Date();
                await record.save();

                const embed = new EmbedBuilder()
                    .setTitle('Bắt đầu ca làm việc')
                    .setDescription(`Bạn đã bắt đầu ca làm việc. Chúc bạn làm việc hiệu quả!`)
                    .setColor('Green')
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] });
            }
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Có lỗi xảy ra khi cập nhật trạng thái ca trực.' });
        }
    }
};
