'use strict';

const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { Op } = require('sequelize');
const Challenge = require('../../../models/Challenge');
const ChallengeProgress = require('../../../models/ChallengeProgress');
const Economy = require('../../../models/Economy');
const Profile = require('../../../models/Profile');
const { sequelize } = require('../../../utils/db');

module.exports = {
    name: 'challenge',
    description: 'Hệ thống thử thách',
    category: 'Challenge',
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('challenge')
        .setDescription('Hệ thống thử thách')
        .addSubcommand(sub => 
            sub.setName('create')
                .setDescription('Tạo thử thách mới (Admin)')
                .addStringOption(opt => opt.setName('title').setDescription('Tiêu đề').setRequired(true))
                .addStringOption(opt => opt.setName('type').setDescription('Loại (daily/weekly/custom)').setRequired(true).addChoices(
                    { name: 'Hàng ngày', value: 'daily' },
                    { name: 'Hàng tuần', value: 'weekly' },
                    { name: 'Tùy chỉnh', value: 'custom' }
                ))
                .addStringOption(opt => opt.setName('goal_type').setDescription('Loại mục tiêu').setRequired(true).addChoices(
                    { name: 'Tin nhắn', value: 'messages' },
                    { name: 'Thoại', value: 'voice' },
                    { name: 'Tương tác (reactions)', value: 'reactions' }
                ))
                .addIntegerOption(opt => opt.setName('goal_count').setDescription('Số lượng mục tiêu').setRequired(true))
                .addStringOption(opt => opt.setName('description').setDescription('Mô tả chi tiết'))
                .addIntegerOption(opt => opt.setName('reward_coins').setDescription('Thưởng xu'))
                .addStringOption(opt => opt.setName('reward_badge').setDescription('Thưởng huy hiệu'))
                .addIntegerOption(opt => opt.setName('duration_days').setDescription('Số ngày diễn ra'))
        )
        .addSubcommand(sub => sub.setName('list').setDescription('Xem danh sách thử thách đang diễn ra'))
        .addSubcommand(sub => sub.setName('progress').setDescription('Xem tiến độ thử thách của bạn'))
        .addSubcommand(sub => 
            sub.setName('leaderboard')
                .setDescription('Bảng xếp hạng của một thử thách')
                .addIntegerOption(opt => opt.setName('id').setDescription('ID thử thách').setRequired(true))
        )
        .addSubcommand(sub => 
            sub.setName('claim')
                .setDescription('Nhận thưởng khi hoàn thành')
                .addIntegerOption(opt => opt.setName('id').setDescription('ID thử thách').setRequired(true))
        ),
    async execute(interactionOrMessage, args, client) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
        if (!isSlash) return;

        await interactionOrMessage.deferReply({ flags: 64 });

        const subcommand = interactionOrMessage.options.getSubcommand();
        const guild = interactionOrMessage.guild;
        const user = interactionOrMessage.user;

        try {
            if (subcommand === 'create') {
                if (!interactionOrMessage.member.permissions.has(PermissionFlagsBits.Administrator)) {
                    return interactionOrMessage.editReply({ content: '❌ Bạn không có quyền Administrator để tạo thử thách.' });
                }

                const title = interactionOrMessage.options.getString('title');
                const type = interactionOrMessage.options.getString('type');
                const goalType = interactionOrMessage.options.getString('goal_type');
                const goalCount = interactionOrMessage.options.getInteger('goal_count');
                const description = interactionOrMessage.options.getString('description') || 'Không có mô tả.';
                const rewardCoins = interactionOrMessage.options.getInteger('reward_coins') || 0;
                const rewardBadge = interactionOrMessage.options.getString('reward_badge');
                const durationDays = interactionOrMessage.options.getInteger('duration_days') || 7;

                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + durationDays);

                const newChallenge = await Challenge.create({
                    guildId: guild.id,
                    title,
                    description,
                    type,
                    goalType,
                    goalCount,
                    rewardCoins,
                    rewardBadge,
                    expiresAt,
                    isActive: true
                });

                const embed = new EmbedBuilder()
                    .setTitle('🎉 Thử Thách Mới!')
                    .setColor('#00D26A')
                    .setDescription(`**${title}**\n${description}`)
                    .addFields(
                        { name: 'Mục tiêu', value: `${goalCount} ${goalType}`, inline: true },
                        { name: 'Phần thưởng', value: `💰 ${rewardCoins} xu${rewardBadge ? `\n🎖️ Huy hiệu: ${rewardBadge}` : ''}`, inline: true },
                        { name: 'Hạn chót', value: `<t:${Math.floor(expiresAt.getTime() / 1000)}:R>`, inline: true }
                    )
                    .setFooter({ text: `ID Thử thách: ${newChallenge.id} | Bản quyền thuộc về Aqua Studio & Khánh Linh` });

                await interactionOrMessage.channel.send({ embeds: [embed] });
                return interactionOrMessage.editReply({ content: '✅ Đã tạo thử thách thành công!' });
            }

            if (subcommand === 'list') {
                const activeChallenges = await Challenge.findAll({
                    where: { guildId: guild.id, isActive: true, expiresAt: { [Op.gt]: new Date() } }
                });

                if (!activeChallenges.length) {
                    return interactionOrMessage.editReply({ content: '❌ Hiện không có thử thách nào đang diễn ra.' });
                }

                const embed = new EmbedBuilder()
                    .setTitle('📜 Danh sách thử thách')
                    .setColor('#7B2FBE')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

                activeChallenges.forEach(ch => {
                    embed.addFields({
                        name: `#${ch.id} - ${ch.title}`,
                        value: `Mục tiêu: **${ch.goalCount}** ${ch.goalType}\nThưởng: **${ch.rewardCoins}** xu\nHạn chót: <t:${Math.floor(ch.expiresAt.getTime() / 1000)}:R>`
                    });
                });

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'progress') {
                const activeChallenges = await Challenge.findAll({
                    where: { guildId: guild.id, isActive: true, expiresAt: { [Op.gt]: new Date() } }
                });

                if (!activeChallenges.length) {
                    return interactionOrMessage.editReply({ content: '❌ Hiện không có thử thách nào đang diễn ra.' });
                }

                const embed = new EmbedBuilder()
                    .setTitle(`📊 Tiến độ thử thách của ${user.username}`)
                    .setColor('#00D26A')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

                for (const ch of activeChallenges) {
                    const progressRecord = await ChallengeProgress.findOne({
                        where: { challengeId: ch.id, userId: user.id }
                    });
                    const current = progressRecord ? progressRecord.progress : 0;
                    const isCompleted = progressRecord ? progressRecord.isCompleted : false;
                    
                    let pct = Math.min(100, Math.floor((current / ch.goalCount) * 100));
                    if (isCompleted) pct = 100;
                    const blocks = Math.floor(pct / 10);
                    const bar = '█'.repeat(blocks) + '░'.repeat(10 - blocks);

                    embed.addFields({
                        name: `#${ch.id} - ${ch.title}`,
                        value: `${bar} **${pct}%** (${current}/${ch.goalCount})\nTrạng thái: ${isCompleted ? '✅ Đã hoàn thành' : '⏳ Đang thực hiện'}`
                    });
                }

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'leaderboard') {
                const id = interactionOrMessage.options.getInteger('id');
                const challenge = await Challenge.findByPk(id);

                if (!challenge || challenge.guildId !== guild.id) {
                    return interactionOrMessage.editReply({ content: '❌ Không tìm thấy thử thách này.' });
                }

                const topProgress = await ChallengeProgress.findAll({
                    where: { challengeId: id },
                    order: [['progress', 'DESC']],
                    limit: 10
                });

                let desc = '';
                topProgress.forEach((p, idx) => {
                    const rank = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `**#${idx + 1}**`;
                    desc += `${rank} <@${p.userId}>: **${p.progress}** / ${challenge.goalCount}\n`;
                });

                const embed = new EmbedBuilder()
                    .setTitle(`🏆 Bảng Xếp Hạng: ${challenge.title}`)
                    .setColor('#F9CA24')
                    .setDescription(desc || 'Chưa có ai tham gia.')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            if (subcommand === 'claim') {
                const id = interactionOrMessage.options.getInteger('id');
                const challenge = await Challenge.findByPk(id);

                if (!challenge || challenge.guildId !== guild.id) {
                    return interactionOrMessage.editReply({ content: '❌ Không tìm thấy thử thách này.' });
                }

                const progressRecord = await ChallengeProgress.findOne({
                    where: { challengeId: id, userId: user.id }
                });

                if (!progressRecord || progressRecord.progress < challenge.goalCount) {
                    return interactionOrMessage.editReply({ content: '❌ Bạn chưa hoàn thành mục tiêu của thử thách này.' });
                }

                if (progressRecord.isClaimed) {
                    return interactionOrMessage.editReply({ content: '❌ Bạn đã nhận thưởng cho thử thách này rồi.' });
                }

                progressRecord.isCompleted = true;
                progressRecord.isClaimed = true;
                await progressRecord.save();

                if (challenge.rewardCoins > 0) {
                    const [eco] = await Economy.findOrCreate({ where: { userId: user.id, guildId: guild.id }, defaults: { balance: 0 } });
                    eco.balance += challenge.rewardCoins;
                    await eco.save();
                }

                if (challenge.rewardBadge) {
                    const [prof] = await Profile.findOrCreate({ where: { userId: user.id, guildId: guild.id }, defaults: { badges: '[]' } });
                    const badges = prof.get('badges') || [];
                    if (!badges.includes(challenge.rewardBadge)) {
                        badges.push(challenge.rewardBadge);
                        prof.set('badges', badges);
                        await prof.save();
                    }
                }

                const embed = new EmbedBuilder()
                    .setTitle('🎉 Nhận Thưởng Thành Công!')
                    .setColor('#00D26A')
                    .setDescription(`Bạn đã hoàn thành thử thách **${challenge.title}**!`)
                    .addFields({ name: 'Phần thưởng', value: `💰 **${challenge.rewardCoins}** xu${challenge.rewardBadge ? `\n🎖️ **${challenge.rewardBadge}**` : ''}` })
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

                return interactionOrMessage.editReply({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Lỗi challenge:', error);
            const errEmbed = new EmbedBuilder()
                .setTitle('❌ Có lỗi xảy ra')
                .setColor('#FF4757')
                .setDescription('Không thể thực hiện lệnh lúc này.')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
            return interactionOrMessage.editReply({ embeds: [errEmbed] });
        }
    }
};
