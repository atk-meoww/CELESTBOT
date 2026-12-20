const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    name: 'antinuke',
    description: 'Quản lý chế độ Anti-Nuke',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const subcommand = args[0];
        let config = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: message.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiNuke = true;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Nuke').setDescription('✅ Đã BẬT chế độ Anti-Nuke.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiNuke = false;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Nuke').setDescription('❌ Đã TẮT chế độ Anti-Nuke.')] });
        } else {
            const status = securityConfig.antiNuke ? 'BẬT ✅' : 'TẮT ❌';
            message.reply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Anti-Nuke Status').setDescription(`Trạng thái hiện tại: ${status}`)] });
        }
    }
};
