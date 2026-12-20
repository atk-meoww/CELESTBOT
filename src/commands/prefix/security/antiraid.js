const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    name: 'antiraid',
    description: 'Quản lý chế độ Anti-Raid',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const subcommand = args[0];
        let config = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: message.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);

        if (subcommand === 'on') {
            securityConfig.antiRaid = true;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Anti-Raid').setDescription('✅ Đã BẬT chế độ Anti-Raid.')] });
        } else if (subcommand === 'off') {
            securityConfig.antiRaid = false;
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Anti-Raid').setDescription('❌ Đã TẮT chế độ Anti-Raid.')] });
        } else {
            const status = securityConfig.antiRaid ? 'BẬT ✅' : 'TẮT ❌';
            message.reply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Anti-Raid Status').setDescription(`Trạng thái hiện tại: ${status}`)] });
        }
    }
};
