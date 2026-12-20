'use strict';

const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const Event = require('../../../models/Event');

module.exports = {
    name: 'event',
    description: 'Quản lý các sự kiện',
    category: 'Event',
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('event')
        .setDescription('Hệ thống quản lý sự kiện')
        .addSubcommand(subcommand =>
            subcommand
                .setName('create')
                .setDescription('Tạo một sự kiện mới')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('Xem danh sách các sự kiện sắp tới')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('cancel')
                .setDescription('Hủy một sự kiện')
                .addStringOption(option =>
                    option.setName('id')
                        .setDescription('ID của sự kiện cần hủy')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('attendees')
                .setDescription('Xem danh sách người tham gia sự kiện')
                .addStringOption(option =>
                    option.setName('id')
                        .setDescription('ID của sự kiện')
                        .setRequired(true)
                )
        ),
    async execute(interactionOrMessage, args, client) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
        if (!isSlash) return;

        const subcommand = interactionOrMessage.options.getSubcommand();
        const actor = interactionOrMessage.user;

        if (subcommand === 'create') {
            const modal = new ModalBuilder()
                .setCustomId('event_create_modal')
                .setTitle('Tạo Sự Kiện Mới');

            const titleInput = new TextInputBuilder()
                .setCustomId('event_title')
                .setLabel('Tiêu đề sự kiện')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Nhập tiêu đề sự kiện');

            const descInput = new TextInputBuilder()
                .setCustomId('event_desc')
                .setLabel('Mô tả chi tiết')
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(false)
                .setPlaceholder('Nhập mô tả sự kiện (tùy chọn)');

            const timeInput = new TextInputBuilder()
                .setCustomId('event_time')
                .setLabel('Thời gian bắt đầu (DD/MM/YYYY HH:mm)')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: 30/07/2026 15:00');

            const maxInput = new TextInputBuilder()
                .setCustomId('event_max')
                .setLabel('Số lượng người tham gia tối đa (0 = Vô hạn)')
                .setStyle(TextInputStyle.Short)
                .setRequired(false)
                .setPlaceholder('0');

            modal.addComponents(
                new ActionRowBuilder().addComponents(titleInput),
                new ActionRowBuilder().addComponents(descInput),
                new ActionRowBuilder().addComponents(timeInput),
                new ActionRowBuilder().addComponents(maxInput)
            );

            await interactionOrMessage.showModal(modal);

            try {
                const submitted = await interactionOrMessage.awaitModalSubmit({
                    filter: i => i.customId === 'event_create_modal' && i.user.id === actor.id,
                    time: 300000
                });

                await submitted.deferReply({ flags: 64 });

                const title = submitted.fields.getTextInputValue('event_title');
                const description = submitted.fields.getTextInputValue('event_desc') || 'Không có mô tả';
                const timeStr = submitted.fields.getTextInputValue('event_time');
                const maxStr = submitted.fields.getTextInputValue('event_max') || '0';
                const maxParticipants = parseInt(maxStr, 10) || 0;

                try {
                    const [datePart, timePart] = timeStr.split(' ');
                    const [d, m, y] = datePart.split('/');
                    const startTime = new Date(y, m - 1, d, ...timePart.split(':'));

                    if (isNaN(startTime.getTime())) throw new Error('Invalid Date');

                    const newEvent = await Event.create({
                        guildId: interactionOrMessage.guildId,
                        hostId: actor.id,
                        title,
                        description,
                        startTime,
                        maxParticipants,
                        status: 'active',
                        participants: JSON.stringify([actor.id])
                    });

                    const embed = new EmbedBuilder()
                        .setColor('#00D26A')
                        .setTitle(`🎉 Sự kiện mới: ${title}`)
                        .setDescription(description)
                        .addFields(
                            { name: 'Thời gian', value: `<t:${Math.floor(startTime.getTime() / 1000)}:F>`, inline: true },
                            { name: 'Tổ chức bởi', value: `<@${actor.id}>`, inline: true },
                            { name: 'Số lượng', value: maxParticipants > 0 ? `1/${maxParticipants}` : 'Không giới hạn', inline: true },
                            { name: 'ID Sự kiện', value: newEvent.id.toString(), inline: false }
                        )
                        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                        .setTimestamp();

                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId(`event_join_${newEvent.id}`)
                            .setLabel('Tham gia')
                            .setStyle(ButtonStyle.Success)
                            .setEmoji('✅'),
                        new ButtonBuilder()
                            .setCustomId(`event_leave_${newEvent.id}`)
                            .setLabel('Hủy tham gia')
                            .setStyle(ButtonStyle.Danger)
                            .setEmoji('❌')
                    );

                    const message = await interactionOrMessage.channel.send({ embeds: [embed], components: [row] });
                    newEvent.messageId = message.id;
                    await newEvent.save();

                    await submitted.editReply({ content: `✅ Tạo sự kiện thành công! ID: **${newEvent.id}**` });
                } catch (err) {
                    await submitted.editReply({ content: '❌ Định dạng thời gian không hợp lệ. Vui lòng sử dụng định dạng `DD/MM/YYYY HH:mm`.' });
                }
            } catch (err) {
                console.error('Modal timeout or error', err);
            }
            return;
        }

        await interactionOrMessage.deferReply({ flags: 64 });

        if (subcommand === 'list') {
            const events = await Event.findAll({
                where: { guildId: interactionOrMessage.guildId, status: 'active' },
                order: [['startTime', 'ASC']],
                limit: 10
            });

            if (!events || events.length === 0) {
                return interactionOrMessage.editReply({ content: '❌ Hiện không có sự kiện nào sắp tới.' });
            }

            const embed = new EmbedBuilder()
                .setColor('#7B2FBE')
                .setTitle('📅 Danh sách sự kiện sắp tới')
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                .setTimestamp();

            for (const ev of events) {
                const participants = typeof ev.participants === 'string' ? JSON.parse(ev.participants) : ev.participants;
                const count = Array.isArray(participants) ? participants.length : 0;
                embed.addFields({
                    name: `ID: ${ev.id} | ${ev.title}`,
                    value: `Bắt đầu: <t:${Math.floor(new Date(ev.startTime).getTime() / 1000)}:R>\nTổ chức bởi: <@${ev.hostId}>\nTham gia: ${count}${ev.maxParticipants > 0 ? `/${ev.maxParticipants}` : ''}`
                });
            }

            return interactionOrMessage.editReply({ embeds: [embed] });
        }

        if (subcommand === 'cancel') {
            const eventId = interactionOrMessage.options.getString('id');
            const event = await Event.findOne({ where: { id: eventId, guildId: interactionOrMessage.guildId } });

            if (!event) {
                return interactionOrMessage.editReply({ content: '❌ Không tìm thấy sự kiện với ID này.' });
            }

            const member = await interactionOrMessage.guild.members.fetch(actor.id);
            const isAdmin = member.permissions.has('Administrator');

            if (event.hostId !== actor.id && !isAdmin) {
                return interactionOrMessage.editReply({ content: '❌ Bạn không có quyền hủy sự kiện này.' });
            }

            if (event.status === 'cancelled') {
                return interactionOrMessage.editReply({ content: '⚠️ Sự kiện này đã bị hủy từ trước.' });
            }

            event.status = 'cancelled';
            await event.save();

            if (event.messageId) {
                try {
                    const msg = await interactionOrMessage.channel.messages.fetch(event.messageId);
                    if (msg) {
                        const embed = EmbedBuilder.from(msg.embeds[0])
                            .setColor('#FF4757')
                            .setTitle(`❌ Sự kiện đã bị hủy: ${event.title}`);
                        await msg.edit({ embeds: [embed], components: [] });
                    }
                } catch (e) {
                    console.error('Cannot edit event message', e);
                }
            }

            return interactionOrMessage.editReply({ content: `✅ Đã hủy sự kiện **${event.title}** thành công.` });
        }

        if (subcommand === 'attendees') {
            const eventId = interactionOrMessage.options.getString('id');
            const event = await Event.findOne({ where: { id: eventId, guildId: interactionOrMessage.guildId } });

            if (!event) {
                return interactionOrMessage.editReply({ content: '❌ Không tìm thấy sự kiện với ID này.' });
            }

            const participants = typeof event.participants === 'string' ? JSON.parse(event.participants) : (event.participants || []);

            if (!participants || participants.length === 0) {
                return interactionOrMessage.editReply({ content: 'Chưa có ai đăng ký tham gia sự kiện này.' });
            }

            const list = participants.map((id, index) => `${index + 1}. <@${id}>`).join('\n');
            const embed = new EmbedBuilder()
                .setColor('#F9CA24')
                .setTitle(`👥 Danh sách tham gia: ${event.title}`)
                .setDescription(list.substring(0, 4000))
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                .setTimestamp();

            return interactionOrMessage.editReply({ embeds: [embed] });
        }
    }
};
