const { EmbedBuilder } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    name: 'onboard',
    description: 'Quy trình onboarding',
    category: 'HR',
    async run(client, message, args) {
        try {
            const target = message.mentions.users.first() || message.author;
            let record = await StaffRecord.findOne({ where: { guildId: message.guild.id, userId: target.id } });
            const embed = new EmbedBuilder()
                .setTitle('Quy trình onboarding')
                .setDescription('Gửi DM chào mừng + hướng dẫn.')
                .addFields(
                    { name: 'Nhân viên', value: '<@' + target.id + '>', inline: true },
                    { name: 'Trạng thái', value: record ? 'Có hồ sơ' : 'Chưa có hồ sơ', inline: true }
                )
                .setColor('#2ECC71')
                .setTimestamp();
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Đã xảy ra lỗi khi thực thi lệnh.');
        }
    }
};
