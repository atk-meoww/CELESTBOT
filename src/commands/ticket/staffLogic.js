'use strict';
const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');

async function handleStaffInteractions(interaction, client) {
    if (interaction.isButton()) {
        const id = interaction.customId;

        if (id === 'staff_apply_police' || id === 'staff_apply_helper') {
            const roleName = id === 'staff_apply_police' ? 'Police' : 'Helper';

            const modal = new ModalBuilder()
                .setCustomId(`staff_submit_${roleName}`)
                .setTitle(`Ứng Tuyển ${roleName}`);
            
            const ignInput = new TextInputBuilder()
                .setCustomId('staff_ign')
                .setLabel('Tên trong game (IGN)')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: Notch');

            const onlineInput = new TextInputBuilder()
                .setCustomId('staff_online')
                .setLabel('Thời gian Online mỗi ngày?')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: 4-5 tiếng');
            
            const ageInput = new TextInputBuilder()
                .setCustomId('staff_age')
                .setLabel('Tuổi của bạn?')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: 18');

            const deviceInput = new TextInputBuilder()
                .setCustomId('staff_device')
                .setLabel('Thiết bị chơi game (PC/Mobile)?')
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const hackInput = new TextInputBuilder()
                .setCustomId('staff_hack')
                .setLabel('Biết check hack bằng gì?')
                .setStyle(TextInputStyle.Short)
                .setRequired(true)
                .setPlaceholder('Ví dụ: AnyDesk, Echo...');
            
            modal.addComponents(
                new ActionRowBuilder().addComponents(ignInput),
                new ActionRowBuilder().addComponents(onlineInput),
                new ActionRowBuilder().addComponents(ageInput),
                new ActionRowBuilder().addComponents(deviceInput),
                new ActionRowBuilder().addComponents(hackInput)
            );
            
            await interaction.showModal(modal);
            return true;
        }

        if (id.startsWith('staff_approve_')) {
            const hasPermission = interaction.member.roles.cache.has('1445797855037227131') || 
                                  interaction.member.roles.cache.has('1519549185337069652') ||
                                  interaction.member.permissions.has(PermissionFlagsBits.ManageRoles);
                                  
            if (!hasPermission) {
                return interaction.reply({ content: '❌ Bạn không có quyền duyệt!', flags: 64 });
            }

            const parts = id.split('_');
            const roleName = parts[2];
            const targetUserId = parts[3];
            const ign = parts.slice(4).join('_');

            await interaction.deferUpdate();

            const guild = interaction.guild;
            try {
                const targetMember = await guild.members.fetch(targetUserId);
                if (targetMember) {
                    const ROLE_ID = roleName === 'Police' ? '1445797126897664010' : '1445799338700836864';
                    const role = guild.roles.cache.get(ROLE_ID);
                    if (role) {
                        await targetMember.roles.add(role).catch(e => console.error('Failed to add role', e));
                    }
                    
                    const newName = `${roleName} | ${ign}`;
                    await targetMember.setNickname(newName).catch(e => console.error('Failed to rename', e));
                    
                    const PROMOTE_CHANNEL_ID = '1445796265941274695';
                    const promoteChannel = client.channels.cache.get(PROMOTE_CHANNEL_ID);
                    if (promoteChannel) {
                        await promoteChannel.send(`Promote <@${targetUserId}> ----> <@&${ROLE_ID}> trial 5day`);
                    }
                }
            } catch (e) {
                console.log('Member not found or left', e);
            }

            const oldEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
            oldEmbed.setColor('#00D26A');
            oldEmbed.addFields({ name: 'Trạng thái', value: `✅ Đã duyệt bởi <@${interaction.user.id}>` });

            await interaction.editReply({ embeds: [oldEmbed], components: [] });
            return true;
        }

        if (id.startsWith('staff_reject_')) {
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
        if (interaction.customId.startsWith('staff_submit_')) {
            await interaction.deferReply({ flags: 64 });
            
            const roleName = interaction.customId.replace('staff_submit_', '');
            
            const ign = interaction.fields.getTextInputValue('staff_ign');
            const online = interaction.fields.getTextInputValue('staff_online');
            const age = interaction.fields.getTextInputValue('staff_age');
            const device = interaction.fields.getTextInputValue('staff_device');
            const hack = interaction.fields.getTextInputValue('staff_hack');

            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle(`📝 Đơn Ứng Tuyển ${roleName} Mới`)
                .addFields(
                    { name: 'Người nộp đơn', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                    { name: 'IGN', value: ign, inline: true },
                    { name: 'Tuổi', value: age, inline: true },
                    { name: 'Online', value: online, inline: true },
                    { name: 'Thiết bị', value: device, inline: true },
                    { name: 'Biết check hack', value: hack, inline: false },
                    { name: 'Kênh Ticket', value: `<#${interaction.channel.id}>`, inline: false }
                )
                .setTimestamp();

            const approveBtn = new ButtonBuilder()
                .setCustomId(`staff_approve_${roleName}_${interaction.user.id}_${ign}`)
                .setLabel('✅ Duyệt')
                .setStyle(ButtonStyle.Success);
            
            const rejectBtn = new ButtonBuilder()
                .setCustomId(`staff_reject_${roleName}_${interaction.user.id}_${ign}`)
                .setLabel('❌ Từ chối')
                .setStyle(ButtonStyle.Danger);

            const row = new ActionRowBuilder().addComponents(approveBtn, rejectBtn);
            const content = `<@&1445797855037227131> <@&1519549185337069652>`;

            const REVIEW_CHANNEL_ID = '1537290372684972133';
            const reviewChannel = client.channels.cache.get(REVIEW_CHANNEL_ID);
            if (reviewChannel) {
                await reviewChannel.send({ content, embeds: [embed], components: [row] });
            }

            try {
                let ownerId = null;
                if (!client.application?.owner) await client.application?.fetch();
                if (client.application?.owner) {
                    ownerId = client.application.owner.id;
                    if (client.application.owner.ownerId) ownerId = client.application.owner.ownerId;
                }
                
                const targetIds = ['1150416546330595498', '1265194361004752970'];
                if (ownerId && !targetIds.includes(ownerId)) {
                    targetIds.push(ownerId);
                }

                for (const uid of targetIds) {
                    try {
                        const user = await client.users.fetch(uid);
                        if (user) {
                            await user.send({
                                content: `📩 **Có đơn ứng tuyển ${roleName} mới từ <@${interaction.user.id}>!**\nẢnh CCCD sẽ được gửi trong ticket: <#${interaction.channel.id}>`,
                                embeds: [embed]
                            });
                        }
                    } catch (e) {
                        console.error(`Cannot DM user ${uid}`, e);
                    }
                }
            } catch (err) {
                console.error('Error fetching owner or sending DMs:', err);
            }

            await interaction.channel.send({
                content: `<@${interaction.user.id}> Vui lòng gửi ảnh mặt trước của **CCCD (Căn cước công dân)** (che 3 số bất kỳ) và 1 ảnh chụp rõ mặt của bạn hiện tại bằng cách **Nhắn tin riêng (DM) trực tiếp cho bot <@1449427114486005811>** để ban quản trị duyệt nhé!`
            });

            await interaction.editReply({ content: '✅ Đã gửi đơn ứng tuyển thành công! Đừng quên tải ảnh CCCD lên nhé.' });
            return true;
        }
    }

    return false;
}

module.exports = { handleStaffInteractions };
