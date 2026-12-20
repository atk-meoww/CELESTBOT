const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antiraid')
        .setDescription('Quản lý chế độ Anti-Raid')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => sub.setName('on').setDescription('Bật Anti-Raid'))
        .addSubcommand(sub => sub.setName('off').setDescription('Tắt Anti-Raid'))
        .addSubcommand(sub => sub.setName('status').setDescription('Xem trạng thái Anti-Raid')),
    async execute(interaction) {
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        let config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: interaction.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiRaid = true;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Raid').setDescription('✅ Đã BẬT chế độ Anti-Raid. Cấm tài khoản dưới 7 ngày.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiRaid = false;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Raid').setDescription('❌ Đã TẮT chế độ Anti-Raid.')] });
        } else {
            const status = securityConfig.antiRaid ? 'BẬT ✅' : 'TẮT ❌';
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Anti-Raid Status').setDescription(`Trạng thái hiện tại: ${status}`)] });
        }
    }
};
