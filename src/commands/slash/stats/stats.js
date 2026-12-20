'use strict';

const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const { Op } = require('sequelize');
const ActivityLog = require('../../../models/ActivityLog');
const { sequelize } = require('../../../utils/db');

module.exports = {
    name: 'stats',
    description: 'Xem thống kê máy chủ và cá nhân',
    category: 'Stats',
    cooldown: 10,
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Xem thống kê máy chủ và cá nhân')
        .addSubcommand(sub => 
            sub.setName('server')
                .setDescription('Xem tổng quan máy chủ')
        )
        .addSubcommand(sub => 
            sub.setName('top')
                .setDescription('Xem bảng xếp hạng hoạt động')
                .addStringOption(opt => 
                    opt.setName('type')
                        .setDescription('Loại hoạt động')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Tin nhắn', value: 'messages' },
                            { name: 'Thoại', value: 'voice' },
                            { name: 'Tổng hợp', value: 'active' }
                        )
                )
                .addStringOption(opt => 
                    opt.setName('period')
                        .setDescription('Khoảng thời gian')
                        .setRequired(false)
                        .addChoices(
                            { name: 'Tuần này', value: 'week' },
                            { name: 'Tháng này', value: 'month' },
                            { name: 'Tất cả', value: 'all' }
                        )
                )
        )
        .addSubcommand(sub => 
            sub.setName('me')
                .setDescription('Xem thống kê cá nhân của bạn')
        )
        .addSubcommand(sub => 
            sub.setName('channel')
                .setDescription('Xem thống kê một kênh cụ thể')
                .addChannelOption(opt => 
                    opt.setName('channel')
                        .setDescription('Chọn kênh cần xem')
                        .setRequired(true)
                        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildVoice)
                )
        ),
    async execute(interactionOrMessage, args, client) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
        if (!isSlash) return;

        await interactionOrMessage.deferReply({ flags: 64 });
        
        const subcommand = interactionOrMessage.options.getSubcommand();
        const guild = interactionOrMessage.guild;
        const user = interactionOrMessage.user;

        try {
            if (subcommand === 'server') {
                const members = await guild.members.fetch();
                const online = members.filter(m => m.presence?.status === 'online' || m.presence?.status === 'dnd' || m.presence?.status === 'idle').size;
                
                const embed = new EmbedBuilder()
                    .setTitle(`📊 Thống kê máy chủ: ${guild.name}`)
                    .setColor('#7B2FBE')
                    .setThumbnail(guild.iconURL({ dynamic: true }))
                    .addFields(
                        { name: '👥 Thành viên', value: `Tổng: **${guild.memberCount}**\nOnline: **${online}**`, inline: true },
                        { name: '📁 Kênh', value: `Tổng: **${guild.channels.cache.size}**`, inline: true },
                        { name: '🎭 Vai trò (Roles)', value: `Tổng: **${guild.roles.cache.size}**`, inline: true },
                        { name: '🚀 Cấp độ Boost', value: `Level **${guild.premiumTier}** (${guild.premiumSubscriptionCount} boosts)`, inline: true },
                        { name: '👑 Chủ sở hữu', value: `<@${guild.ownerId}>`, inline: true },
                        { name: '📅 Ngày tạo', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }
                    )
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                    .setTimestamp();

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'top') {
                const type = interactionOrMessage.options.getString('type');
                const period = interactionOrMessage.options.getString('period') || 'week';
                
                let dateFilter = {};
                const now = new Date();
                if (period === 'week') {
                    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    dateFilter = { createdAt: { [Op.gte]: lastWeek } };
                } else if (period === 'month') {
                    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    dateFilter = { createdAt: { [Op.gte]: lastMonth } };
                }

                const topStats = await ActivityLog.findAll({
                    attributes: [
                        'userId',
                        [sequelize.fn('sum', sequelize.col('count')), 'total']
                    ],
                    where: {
                        guildId: guild.id,
                        type: type,
                        ...dateFilter
                    },
                    group: ['userId'],
                    order: [[sequelize.fn('sum', sequelize.col('count')), 'DESC']],
                    limit: 10
                });

                if (!topStats.length) {
                    return interactionOrMessage.editReply({ content: 'Không có dữ liệu thống kê nào cho khoảng thời gian này.' });
                }

                let desc = '';
                const medals = ['🥇', '🥈', '🥉'];
                for (let i = 0; i < topStats.length; i++) {
                    const stat = topStats[i];
                    const rank = i < 3 ? medals[i] : `**#${i + 1}**`;
                    const totalVal = Math.floor(stat.get('total'));
                    const unit = type === 'voice' ? 'phút' : 'lượt';
                    desc += `${rank} <@${stat.userId}>: **${totalVal}** ${unit}\n`;
                }

                const periodStr = period === 'week' ? 'Tuần này' : (period === 'month' ? 'Tháng này' : 'Tất cả');
                const typeStr = type === 'messages' ? 'Tin nhắn' : (type === 'voice' ? 'Thoại' : 'Hoạt động');

                const embed = new EmbedBuilder()
                    .setTitle(`🏆 Bảng Xếp Hạng ${typeStr} - ${periodStr}`)
                    .setColor('#F9CA24')
                    .setDescription(desc)
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                    .setTimestamp();

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'me') {
                const myStats = await ActivityLog.findAll({
                    attributes: [
                        'type',
                        [sequelize.fn('sum', sequelize.col('count')), 'total']
                    ],
                    where: {
                        guildId: guild.id,
                        userId: user.id
                    },
                    group: ['type']
                });

                let totalMsgs = 0;
                let totalVoiceMin = 0;

                myStats.forEach(stat => {
                    if (stat.type === 'messages') totalMsgs = Math.floor(stat.get('total'));
                    if (stat.type === 'voice') totalVoiceMin = Math.floor(stat.get('total'));
                });

                const embed = new EmbedBuilder()
                    .setTitle(`👤 Thống kê cá nhân: ${user.username}`)
                    .setColor('#00D26A')
                    .setThumbnail(user.displayAvatarURL({ dynamic: true }))
                    .addFields(
                        { name: '💬 Tin nhắn', value: `**${totalMsgs}** tin nhắn`, inline: true },
                        { name: '🎙️ Thoại', value: `**${(totalVoiceMin / 60).toFixed(1)}** giờ`, inline: true }
                    )
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                    .setTimestamp();

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'channel') {
                const targetChannel = interactionOrMessage.options.getChannel('channel');

                const channelStats = await ActivityLog.findAll({
                    attributes: [
                        'userId',
                        [sequelize.fn('sum', sequelize.col('count')), 'total']
                    ],
                    where: {
                        guildId: guild.id,
                        channelId: targetChannel.id
                    },
                    group: ['userId'],
                    order: [[sequelize.fn('sum', sequelize.col('count')), 'DESC']],
                    limit: 5
                });

                const totalInChannel = channelStats.reduce((sum, stat) => sum + Math.floor(stat.get('total')), 0);
                
                let topChatters = '';
                channelStats.forEach((stat, idx) => {
                    topChatters += `**#${idx + 1}** <@${stat.userId}>: ${Math.floor(stat.get('total'))}\n`;
                });

                const embed = new EmbedBuilder()
                    .setTitle(`📈 Thống kê kênh: #${targetChannel.name}`)
                    .setColor('#7B2FBE')
                    .addFields(
                        { name: '📊 Tổng lượt hoạt động', value: `**${totalInChannel}**`, inline: false },
                        { name: '🏆 Top thành viên', value: topChatters || 'Chưa có hoạt động', inline: false }
                    )
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                    .setTimestamp();

                return interactionOrMessage.editReply({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Lỗi stats:', error);
            const errEmbed = new EmbedBuilder()
                .setTitle('❌ Có lỗi xảy ra')
                .setColor('#FF4757')
                .setDescription('Không thể lấy thống kê lúc này.')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
            return interactionOrMessage.editReply({ embeds: [errEmbed] });
        }
    }
};
