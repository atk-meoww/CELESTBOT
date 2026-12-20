const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    name: 'hire',
    description: 'Tuyển dụng nhân viên (Admin/HR)',
    category: 'Staff',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
            return message.reply('Bạn không có quyền quản lý roles.');
        }

        const user = message.mentions.users.first();
        const role = message.mentions.roles.first();

        if (!user || !role) {
            return message.reply('Vui lòng tag người dùng và role. Cú pháp: `!hire @user @role`');
        }

        const member = await message.guild.members.fetch(user.id).catch(() => null);
        if (!member) return message.reply('Không tìm thấy người dùng này trong server.');

        try {
            const [record, created] = await StaffRecord.findOrCreate({
                where: { guildId: message.guild.id, userId: user.id },
                defaults: { role: role.name }
            });

            if (!created) {
                return message.reply('Người này đã là nhân viên rồi!');
            }

            await member.roles.add(role).catch(() => null);

            const embed = new EmbedBuilder()
                .setTitle('Tuyển dụng thành công')
                .setDescription(`Đã tuyển ${user} vào vị trí **${role.name}**.\nHồ sơ nhân sự đã được tạo.`)
                .setColor('Green')
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await message.reply('Có lỗi xảy ra khi tạo hồ sơ nhân viên.');
        }
    }
};
