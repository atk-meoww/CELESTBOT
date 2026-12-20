const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    name: 'whitelist',
    description: 'Quản lý danh sách whitelist',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const subcommand = args[0];
        let config = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: message.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);
        securityConfig.whitelist = securityConfig.whitelist || [];

        if (subcommand === 'add') {
            const user = message.mentions.users.first();
            if (!user) return message.reply('Tag một user.');
            if (!securityConfig.whitelist.includes(user.id)) securityConfig.whitelist.push(user.id);
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Green').setDescription(`✅ Đã thêm <@${user.id}> vào whitelist.`)] });
        } else if (subcommand === 'remove') {
            const user = message.mentions.users.first();
            if (!user) return message.reply('Tag một user.');
            securityConfig.whitelist = securityConfig.whitelist.filter(id => id !== user.id);
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(`❌ Đã xóa <@${user.id}> khỏi whitelist.`)] });
        } else {
            const list = securityConfig.whitelist.map(id => `<@${id}>`).join(', ') || 'Trống';
            message.reply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Whitelist').setDescription(list)] });
        }
    }
};
