'use strict';
const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { executeConsoleCommand } = require('../../utils/stelaApi');

async function handleMediaInteractions(interaction, client) {
    if (interaction.isButton()) {
        const id = interaction.customId;

        if (id === 'media_fill_info') {
            const modal = new ModalBuilder()
                .setCustomId('media_submit_form')
                .setTitle('Ứng Tuyển Media');
            
            const tiktokInput = new TextInputBuilder()
                .setCustomId('media_tiktok_link')
                .setLabel('Link kênh TikTok của bạn')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('https://tiktok.com/@your_name');
            
            const ignInput = new TextInputBuilder()
                .setCustomId('media_ign')
                .setLabel('Tên trong game (IGN) của bạn')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: Notch');
            
            modal.addComponents(
                new ActionRowBuilder().addComponents(tiktokInput),
                new ActionRowBuilder().addComponents(ignInput)
            );
            
            await interaction.showModal(modal);
            return true;
        }

        if (id.startsWith('media_approve_')) {
            const hasPermission = interaction.member.roles.cache.has('1445797855037227131') || 
                                  interaction.member.roles.cache.has('1519549185337069652') ||
                                  interaction.member.permissions.has(PermissionFlagsBits.ManageRoles);
                                  
            if (!hasPermission) {
                return interaction.reply({ content: '❌ Bạn không có quyền duyệt!', flags: 64 });
            }

            const parts = id.split('_');
            const targetUserId = parts[2];
            const ign = parts.slice(3).join('_');

            await interaction.deferUpdate();

            const guild = interaction.guild;
            try {
                const targetMember = await guild.members.fetch(targetUserId);
                if (targetMember) {
                    const MEDIA_ROLE_ID = '1445794942759866550';
                    const role = guild.roles.cache.get(MEDIA_ROLE_ID);
                    if (role) {
                        await targetMember.roles.add(role).catch(e => console.error('Failed to add role', e));
                    }
                    await targetMember.setNickname(`MEDIA | ${ign}`).catch(e => console.error('Failed to rename', e));
                }
            } catch (e) {
                console.log('Member not found or left', e);
            }

            const cmd = `lp user ${ign} parent set media`;
            await executeConsoleCommand(cmd);

            const oldEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
            oldEmbed.setColor('#00D26A');
            oldEmbed.addFields({ name: 'Trạng thái', value: `✅ Đã duyệt bởi <@${interaction.user.id}>` });

            await interaction.editReply({ embeds: [oldEmbed], components: [] });
            return true;
        }

        if (id.startsWith('media_reject_')) {
            const hasPermission = interaction.member.roles.cache.has('1445797855037227131') || 
                                  interaction.member.roles.cache.has('1519549185337069652') ||
                                  interaction.member.permissions.has(PermissionFlagsBits.ManageRoles);
                                  
            if (!hasPermission) {
                return interaction.reply({ content: '❌ Bạn không có quyền từ chối!', flags: 64 });
            }

            await interaction.deferUpdate();

            const oldEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
            oldEmbed.setColor('#FF4757');
            oldEmbed.addFields({ name: 'Trạng thái', value: `❌ Bị từ chối bởi <@${interaction.user.id}>` });

            await interaction.editReply({ embeds: [oldEmbed], components: [] });
            return true;
        }
    }

    if (interaction.isModalSubmit()) {
        if (interaction.customId === 'media_submit_form') {
            await interaction.deferReply({ flags: 64 });

            const tiktokLink = interaction.fields.getTextInputValue('media_tiktok_link');
            const ign = interaction.fields.getTextInputValue('media_ign');

            const REVIEW_CHANNEL_ID = '1537290372684972133';
            const reviewChannel = client.channels.cache.get(REVIEW_CHANNEL_ID);

            if (!reviewChannel) {
                return interaction.editReply({ content: '❌ Không tìm thấy kênh duyệt (1537290372684972133). Vui lòng báo admin!' });
            }

            const embed = new EmbedBuilder()
                .setColor('#F1C40F')
                .setTitle('🎬 Đơn Ứng Tuyển Media Mới')
                .addFields(
                    { name: 'Người nộp đơn', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                    { name: 'IGN', value: ign, inline: true },
                    { name: 'Link TikTok', value: tiktokLink, inline: false },
                    { name: 'Kênh Ticket', value: `<#${interaction.channel.id}>`, inline: false }
                )
                .setTimestamp();

            const approveBtn = new ButtonBuilder()
                .setCustomId(`media_approve_${interaction.user.id}_${ign}`)
                .setLabel('✅ Duyệt')
                .setStyle(ButtonStyle.Success);
            
            const rejectBtn = new ButtonBuilder()
                .setCustomId(`media_reject_${interaction.user.id}_${ign}`)
                .setLabel('❌ Từ chối')
                .setStyle(ButtonStyle.Danger);

            const row = new ActionRowBuilder().addComponents(approveBtn, rejectBtn);

            const content = `<@&1445797855037227131> <@&1519549185337069652>`;

            await reviewChannel.send({ content, embeds: [embed], components: [row] });
            
            await interaction.editReply({ content: '✅ Đã gửi đơn ứng tuyển thành công! Vui lòng làm theo hướng dẫn bên dưới.' });

            await interaction.channel.send({
                content: `<@${interaction.user.id}> Vui lòng gửi ảnh **CCCD (Căn cước công dân)** mặt trước/sau bằng cách **Nhắn tin riêng (DM) trực tiếp cho bot** nhé!`
            });
            return true;
        }
    }

    return false;
}

module.exports = { handleMediaInteractions };
