const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('whitelist')
        .setDescription('Quản lý danh sách whitelist (Bỏ qua Anti-Raid/Spam)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => sub.setName('add').setDescription('Thêm').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)))
        .addSubcommand(sub => sub.setName('remove').setDescription('Xóa').addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)))
        .addSubcommand(sub => sub.setName('list').setDescription('Danh sách')),
    async execute(interaction) {
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        let config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: interaction.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);
        securityConfig.whitelist = securityConfig.whitelist || [];

        if (subcommand === 'add') {
            const user = interaction.options.getUser('user');
            if (!securityConfig.whitelist.includes(user.id)) securityConfig.whitelist.push(user.id);
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Green').setDescription(`✅ Đã thêm <@${user.id}> vào whitelist.`)] });
        } else if (subcommand === 'remove') {
            const user = interaction.options.getUser('user');
            securityConfig.whitelist = securityConfig.whitelist.filter(id => id !== user.id);
            config.security = securityConfig;
            await config.save();
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(`❌ Đã xóa <@${user.id}> khỏi whitelist.`)] });
        } else {
            const list = securityConfig.whitelist.map(id => `<@${id}>`).join(', ') || 'Trống';
            await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Whitelist').setDescription(list)] });
        }
    }
};
