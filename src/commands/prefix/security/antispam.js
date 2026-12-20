const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    name: 'antispam',
    description: 'Quản lý chế độ Anti-Spam',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const subcommand = args[0];
        let config = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: message.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiSpam = true;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Spam').setDescription('✅ Đã BẬT chế độ Anti-Spam.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiSpam = false;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Spam').setDescription('❌ Đã TẮT chế độ Anti-Spam.')] });
        } else {
            message.reply('Dùng lệnh slash để config nhé.');
        }
    }
};
