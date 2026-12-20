'use strict';

const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const GuildForm = require('../../../models/GuildForm');
const FormSubmission = require('../../../models/FormSubmission');

module.exports = {
    name: 'form',
    description: 'Hệ thống quản lý đơn đăng ký',
    category: 'Form',
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('form')
        .setDescription('Hệ thống quản lý đơn đăng ký')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(sub => sub
            .setName('create')
            .setDescription('Tạo một form mới')
            .addStringOption(opt => opt.setName('name').setDescription('Tên form').setRequired(true))
            .addChannelOption(opt => opt.setName('log_channel').setDescription('Kênh nhận đơn').setRequired(true))
            .addStringOption(opt => opt.setName('q1').setDescription('Câu hỏi 1').setRequired(true))
            .addStringOption(opt => opt.setName('description').setDescription('Mô tả form').setRequired(false))
            .addRoleOption(opt => opt.setName('role_on_approve').setDescription('Role trao khi duyệt đơn').setRequired(false))
            .addStringOption(opt => opt.setName('q2').setDescription('Câu hỏi 2').setRequired(false))
            .addStringOption(opt => opt.setName('q3').setDescription('Câu hỏi 3').setRequired(false))
            .addStringOption(opt => opt.setName('q4').setDescription('Câu hỏi 4').setRequired(false))
        )
        .addSubcommand(sub => sub
            .setName('panel')
            .setDescription('Gửi bảng nộp đơn')
            .addIntegerOption(opt => opt.setName('form_id').setDescription('ID của form').setRequired(true))
        )
        .addSubcommand(sub => sub
            .setName('list')
            .setDescription('Danh sách các form')
        )
        .addSubcommand(sub => sub
            .setName('submissions')
            .setDescription('Xem thống kê đơn của một form')
            .addIntegerOption(opt => opt.setName('form_id').setDescription('ID của form').setRequired(true))
        )
        .addSubcommand(sub => sub
            .setName('close')
            .setDescription('Đóng một form')
            .addIntegerOption(opt => opt.setName('form_id').setDescription('ID của form').setRequired(true))
        ),
    async execute(interactionOrMessage, args, client) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
        if (!isSlash) return;

        const subcommand = interactionOrMessage.options.getSubcommand();

        if (subcommand === 'create') {
            await interactionOrMessage.deferReply({ flags: 64 });
            
            const name = interactionOrMessage.options.getString('name');
            const description = interactionOrMessage.options.getString('description') || 'Không có mô tả.';
            const logChannel = interactionOrMessage.options.getChannel('log_channel');
            const roleOnApprove = interactionOrMessage.options.getRole('role_on_approve');
            const q1 = interactionOrMessage.options.getString('q1');
            const q2 = interactionOrMessage.options.getString('q2');
            const q3 = interactionOrMessage.options.getString('q3');
            const q4 = interactionOrMessage.options.getString('q4');

            const questions = [q1];
            if (q2) questions.push(q2);
            if (q3) questions.push(q3);
            if (q4) questions.push(q4);

            try {
                const form = await GuildForm.create({
                    guildId: interactionOrMessage.guild.id,
                    name: name,
                    description: description,
                    logChannelId: logChannel.id,
                    roleOnApproveId: roleOnApprove ? roleOnApprove.id : null,
                    questions: questions,
                    status: 'open'
                });

                const embed = new EmbedBuilder()
                    .setTitle('✅ Đã tạo form thành công')
                    .setDescription(`**Tên form:** ${name}\n**Mô tả:** ${description}\n**Kênh log:** <#${logChannel.id}>\n**Số câu hỏi:** ${questions.length}`)
                    .setColor('#00D26A')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

                await interactionOrMessage.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                const embed = new EmbedBuilder()
                    .setTitle('❌ Có lỗi xảy ra')
                    .setDescription('Không thể tạo form vào lúc này.')
                    .setColor('#FF4757')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
                await interactionOrMessage.editReply({ embeds: [embed] });
            }
        } 
        else if (subcommand === 'panel') {
            await interactionOrMessage.deferReply({ flags: 64 });
            const formId = interactionOrMessage.options.getInteger('form_id');

            const form = await GuildForm.findOne({ where: { id: formId, guildId: interactionOrMessage.guild.id } });

            if (!form) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ Lỗi')
                    .setDescription('Không tìm thấy form với ID này trong máy chủ.')
                    .setColor('#FF4757')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            const embed = new EmbedBuilder()
                .setTitle(`📝 ${form.name}`)
                .setDescription(form.description)
                .addFields(
                    { name: 'Số câu hỏi', value: `${form.questions.length}`, inline: true },
                    { name: 'Trạng thái', value: form.status === 'open' ? '✅ Mở' : '❌ Đóng', inline: true }
                )
                .setColor('#7B2FBE')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`form_apply_${form.id}`)
                    .setLabel('📝 Nộp Đơn')
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled(form.status !== 'open')
            );

            await interactionOrMessage.channel.send({ embeds: [embed], components: [row] });
            await interactionOrMessage.editReply({ content: 'Đã gửi bảng nộp đơn thành công.' });
        }
        else if (subcommand === 'list') {
            await interactionOrMessage.deferReply({ flags: 64 });

            const forms = await GuildForm.findAll({ where: { guildId: interactionOrMessage.guild.id } });

            if (!forms || forms.length === 0) {
                const embed = new EmbedBuilder()
                    .setTitle('📋 Danh sách form')
                    .setDescription('Chưa có form nào trong máy chủ này.')
                    .setColor('#F59E0B')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            const embed = new EmbedBuilder()
                .setTitle('📋 Danh sách form')
                .setColor('#7B2FBE')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            let description = '';
            forms.forEach(form => {
                const statusEmoji = form.status === 'open' ? '✅' : '❌';
                description += `**ID: ${form.id}** - ${form.name} ${statusEmoji}\n`;
            });
            embed.setDescription(description);

            await interactionOrMessage.editReply({ embeds: [embed] });
        }
        else if (subcommand === 'submissions') {
            await interactionOrMessage.deferReply({ flags: 64 });
            const formId = interactionOrMessage.options.getInteger('form_id');

            const form = await GuildForm.findOne({ where: { id: formId, guildId: interactionOrMessage.guild.id } });
            if (!form) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ Lỗi')
                    .setDescription('Không tìm thấy form với ID này.')
                    .setColor('#FF4757')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            const submissions = await FormSubmission.findAll({ where: { formId: formId } });
            const pending = submissions.filter(s => s.status === 'pending').length;
            const approved = submissions.filter(s => s.status === 'approved').length;
            const rejected = submissions.filter(s => s.status === 'rejected').length;

            const recentSubmissions = submissions.slice(-10).reverse();

            const embed = new EmbedBuilder()
                .setTitle(`📊 Thống kê đơn: ${form.name}`)
                .addFields(
                    { name: 'Tổng số đơn', value: `${submissions.length}`, inline: true },
                    { name: 'Đang chờ', value: `⏳ ${pending}`, inline: true },
                    { name: 'Đã duyệt', value: `✅ ${approved}`, inline: true },
                    { name: 'Từ chối', value: `❌ ${rejected}`, inline: true }
                )
                .setColor('#F9CA24')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            if (recentSubmissions.length > 0) {
                let recentText = '';
                recentSubmissions.forEach(sub => {
                    let emoji = '⏳';
                    if (sub.status === 'approved') emoji = '✅';
                    if (sub.status === 'rejected') emoji = '❌';
                    recentText += `${emoji} Đơn #${sub.id} - <@${sub.userId}>\n`;
                });
                embed.addFields({ name: '10 đơn gần đây', value: recentText });
            }

            await interactionOrMessage.editReply({ embeds: [embed] });
        }
        else if (subcommand === 'close') {
            await interactionOrMessage.deferReply({ flags: 64 });
            const formId = interactionOrMessage.options.getInteger('form_id');

            const form = await GuildForm.findOne({ where: { id: formId, guildId: interactionOrMessage.guild.id } });
            if (!form) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ Lỗi')
                    .setDescription('Không tìm thấy form với ID này.')
                    .setColor('#FF4757')
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
                return interactionOrMessage.editReply({ embeds: [embed] });
            }

            form.status = 'closed';
            await form.save();

            const embed = new EmbedBuilder()
                .setTitle('✅ Thành công')
                .setDescription(`Đã đóng form **${form.name}**. Người dùng sẽ không thể nộp đơn mới.`)
                .setColor('#00D26A')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

            await interactionOrMessage.editReply({ embeds: [embed] });
        }
    }
};
