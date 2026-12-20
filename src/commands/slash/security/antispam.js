const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antispam')
        .setDescription('Quản lý chế độ Anti-Spam')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => sub.setName('on').setDescription('Bật Anti-Spam'))
        .addSubcommand(sub => sub.setName('off').setDescription('Tắt Anti-Spam'))
        .addSubcommand(sub => sub.setName('config').setDescription('Cấu hình Anti-Spam')
            .addIntegerOption(opt => opt.setName('threshold').setDescription('Số tin nhắn').setRequired(true))
            .addIntegerOption(opt => opt.setName('duration').setDescription('Thời gian (giây)').setRequired(true))),
    async execute(interaction) {
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        let config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: interaction.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiSpam = true;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Spam').setDescription('✅ Đã BẬT chế độ Anti-Spam.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiSpam = false;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Spam').setDescription('❌ Đã TẮT chế độ Anti-Spam.')] });
        } else {
            const threshold = interaction.options.getInteger('threshold');
            const duration = interaction.options.getInteger('duration');
            securityConfig.antiSpamThreshold = threshold;
            securityConfig.antiSpamDuration = duration;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Anti-Spam Config').setDescription(`Đã lưu: ${threshold} tin nhắn / ${duration} giây`)] });
        }
    }
};
