const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('antinuke')
        .setDescription('Quản lý chế độ Anti-Nuke')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => sub.setName('on').setDescription('Bật Anti-Nuke'))
        .addSubcommand(sub => sub.setName('off').setDescription('Tắt Anti-Nuke'))
        .addSubcommand(sub => sub.setName('status').setDescription('Xem trạng thái Anti-Nuke')),
    async execute(interaction) {
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        let config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: interaction.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiNuke = true;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Nuke').setDescription('✅ Đã BẬT chế độ Anti-Nuke.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiNuke = false;
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Nuke').setDescription('❌ Đã TẮT chế độ Anti-Nuke.')] });
        } else {
            const status = securityConfig.antiNuke ? 'BẬT ✅' : 'TẮT ❌';
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Anti-Nuke Status').setDescription(`Trạng thái hiện tại: ${status}`)] });
        }
    }
};
