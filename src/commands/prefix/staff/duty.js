const { EmbedBuilder } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    name: 'duty',
    description: 'Bắt đầu hoặc kết thúc ca làm việc (Staff)',
    category: 'Staff',
    async run(client, message, args) {
        try {
            const record = await StaffRecord.findOne({
                where: { guildId: message.guild.id, userId: message.author.id }
            });

            if (!record) {
                return message.reply('Bạn không có hồ sơ nhân viên trong hệ thống.');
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
                return message.reply({ embeds: [embed] });

            } else {
                record.isOnDuty = true;
                record.dutyStartedAt = new Date();
                await record.save();

                const embed = new EmbedBuilder()
                    .setTitle('Bắt đầu ca làm việc')
                    .setDescription(`Bạn đã bắt đầu ca làm việc. Chúc bạn làm việc hiệu quả!`)
                    .setColor('Green')
                    .setTimestamp();
                return message.reply({ embeds: [embed] });
            }
        } catch (error) {
            console.error(error);
            await message.reply('Có lỗi xảy ra khi cập nhật trạng thái ca trực.');
        }
    }
};
