const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const StaffRecord = require('../../../models/StaffRecord');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hire')
        .setDescription('Tuyển dụng nhân viên (Admin/HR)')
        .addUserOption(option => option.setName('user').setDescription('Người dùng được tuyển').setRequired(true))
        .addRoleOption(option => option.setName('role').setDescription('Role nhân viên').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
    async execute(interaction) {
        await interaction.deferReply();
        const user = interaction.options.getUser('user');
        const role = interaction.options.getRole('role');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.editReply({ content: 'Không tìm thấy người dùng này trong server.' });
        }

        try {
            const [record, created] = await StaffRecord.findOrCreate({
                where: { guildId: interaction.guild.id, userId: user.id },
                defaults: { role: role.name }
            });

            if (!created) {
                return interaction.editReply({ content: 'Người này đã là nhân viên rồi!' });
            }

            await member.roles.add(role).catch(() => null);

            const embed = new EmbedBuilder()
                .setTitle('Tuyển dụng thành công')
                .setDescription(`Đã tuyển ${user} vào vị trí **${role.name}**.\nHồ sơ nhân sự đã được tạo.`)
                .setColor('Green')
                .setTimestamp();
            
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Có lỗi xảy ra khi tạo hồ sơ nhân viên.' });
        }
    }
};
