const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
    name: 'blacklist',
    description: 'Quản lý danh sách blacklist',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const subcommand = args[0];
        let config = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
        if (!config) config = await GuildConfig.create({ guildId: message.guild.id });
        
        let securityConfig = config.security || {};
        if (typeof securityConfig === 'string') securityConfig = JSON.parse(securityConfig);
        securityConfig.blacklist = securityConfig.blacklist || [];

        if (subcommand === 'add') {
            const user = message.mentions.users.first();
            if (!user) return message.reply('Tag một user.');
            if (!securityConfig.blacklist.includes(user.id)) securityConfig.blacklist.push(user.id);
            config.security = securityConfig;
            await config.save();
            await message.guild.members.ban(user.id, { reason: 'Blacklisted' }).catch(() => {});
            message.reply({ embeds: [new EmbedBuilder().setColor('Green').setDescription(`✅ Đã thêm <@${user.id}> vào blacklist và ban.`)] });
        } else if (subcommand === 'remove') {
            const user = message.mentions.users.first();
            if (!user) return message.reply('Tag một user.');
            securityConfig.blacklist = securityConfig.blacklist.filter(id => id !== user.id);
            config.security = securityConfig;
            await config.save();
            message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(`❌ Đã xóa <@${user.id}> khỏi blacklist.`)] });
        } else {
            const list = securityConfig.blacklist.map(id => `<@${id}>`).join(', ') || 'Trống';
            message.reply({ embeds: [new EmbedBuilder().setColor('Blue').setTitle('Blacklist').setDescription(list)] });
        }
    }
};
