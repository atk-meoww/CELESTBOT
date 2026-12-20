'use strict';

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Event = require('../models/Event');
const GuildForm = require('../models/GuildForm');
const FormSubmission = require('../models/FormSubmission');

async function handleBot14Buttons(interaction, client) {
  if (client.user.id !== process.env.CLIENT_ID_14) return false;
  const { customId } = interaction;

  if (customId.startsWith('event_join_') || customId.startsWith('event_leave_')) {
    const isJoin = customId.startsWith('event_join_');
    const eventId = customId.replace(isJoin ? 'event_join_' : 'event_leave_', '');
    
    await interaction.deferReply({ flags: 64 });
    const event = await Event.findByPk(eventId);
    if (!event) {
      await interaction.editReply('❌ Sự kiện không tồn tại hoặc đã bị xóa.');
      return true;
    }
    
    if (event.status !== 'upcoming' && event.status !== 'active') {
      await interaction.editReply('❌ Sự kiện này không còn mở đăng ký.');
      return true;
    }

    let participants = event.participants || [];
    const userId = interaction.user.id;

    if (isJoin) {
      if (participants.includes(userId)) {
        await interaction.editReply('⚠️ Bạn đã đăng ký tham gia sự kiện này rồi!');
        return true;
      }
      if (event.maxParticipants > 0 && participants.length >= event.maxParticipants) {
        await interaction.editReply('❌ Sự kiện đã đủ số lượng người tham gia.');
        return true;
      }
      participants.push(userId);
      event.participants = participants;
      await event.save();
      await interaction.editReply('✅ Đăng ký tham gia sự kiện thành công!');
    } else {
      if (!participants.includes(userId)) {
        await interaction.editReply('⚠️ Bạn chưa đăng ký tham gia sự kiện này!');
        return true;
      }
      participants = participants.filter(id => id !== userId);
      event.participants = participants;
      await event.save();
      await interaction.editReply('✅ Đã hủy đăng ký sự kiện.');
    }
    return true;
  }

  if (customId.startsWith('form_apply_')) {
    const formId = customId.replace('form_apply_', '');
    const form = await GuildForm.findByPk(formId);
    if (!form || form.status !== 'open') {
      await interaction.reply({ content: '❌ Form này không tồn tại hoặc đã bị đóng.', flags: 64 });
      return true;
    }

    const modal = new ModalBuilder()
      .setCustomId(`form_modal_${formId}`)
      .setTitle(form.name.slice(0, 45));

    const questions = form.questions || [];
    const rows = questions.map((q, i) => {
      const input = new TextInputBuilder()
        .setCustomId(`q_${i}`)
        .setLabel(String(q).slice(0, 45))
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(i === 0);
      return new ActionRowBuilder().addComponents(input);
    });

    modal.addComponents(...rows);
    await interaction.showModal(modal);
    return true;
  }

  if (customId.startsWith('form_approve_') || customId.startsWith('form_reject_')) {
    const isApprove = customId.startsWith('form_approve_');
    const submissionId = customId.replace(isApprove ? 'form_approve_' : 'form_reject_', '');
    
    await interaction.deferReply({ flags: 64 });
    const submission = await FormSubmission.findByPk(submissionId);
    if (!submission) {
      await interaction.editReply('❌ Đơn này không tồn tại.');
      return true;
    }
    if (submission.status !== 'pending') {
      await interaction.editReply(`❌ Đơn này đã được xử lý (${submission.status}).`);
      return true;
    }

    const form = await GuildForm.findByPk(submission.formId);
    if (!form) {
      await interaction.editReply('❌ Form gốc không còn tồn tại.');
      return true;
    }

    submission.status = isApprove ? 'approved' : 'rejected';
    submission.reviewedBy = interaction.user.id;
    await submission.save();

    if (isApprove && form.roleOnApprove) {
      const member = await interaction.guild.members.fetch(submission.userId).catch(() => null);
      if (member) {
        await member.roles.add(form.roleOnApprove).catch(() => {});
      }
    }

    if (interaction.message) {
      const embed = EmbedBuilder.from(interaction.message.embeds[0]);
      embed.setColor(isApprove ? '#00D26A' : '#FF4757');
      embed.addFields({ name: 'Trạng thái', value: isApprove ? `✅ Duyệt bởi <@${interaction.user.id}>` : `❌ Từ chối bởi <@${interaction.user.id}>` });
      await interaction.message.edit({ embeds: [embed], components: [] }).catch(() => {});
    }

    await interaction.editReply(`✅ Đã ${isApprove ? 'duyệt' : 'từ chối'} đơn thành công.`);
    return true;
  }

  return false;
}

async function handleBot14Modals(interaction, client) {
  if (client.user.id !== process.env.CLIENT_ID_14) return false;
  const { customId } = interaction;

  if (customId.startsWith('form_modal_')) {
    const formId = customId.replace('form_modal_', '');
    await interaction.deferReply({ flags: 64 });

    const form = await GuildForm.findByPk(formId);
    if (!form) {
      await interaction.editReply('❌ Form này không còn tồn tại.');
      return true;
    }

    const answers = [];
    const qCount = form.questions?.length || 0;
    for (let i = 0; i < qCount; i++) {
      answers.push(interaction.fields.getTextInputValue(`q_${i}`) || 'Không có câu trả lời');
    }

    const submission = await FormSubmission.create({
      formId: form.id,
      guildId: interaction.guild.id,
      userId: interaction.user.id,
      answers: answers,
      status: 'pending'
    });

    const logChannel = interaction.guild.channels.cache.get(form.logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setColor('#F9CA24')
        .setTitle(`📝 Đơn Mới: ${form.name}`)
        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
        .setDescription(`Người nộp: <@${interaction.user.id}> (${interaction.user.id})`)
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();

      form.questions.forEach((q, i) => {
        embed.addFields({ name: `Q: ${q}`.slice(0, 256), value: `A: ${answers[i]}`.slice(0, 1024) });
      });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`form_approve_${submission.id}`).setLabel('✅ Duyệt').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`form_reject_${submission.id}`).setLabel('❌ Từ chối').setStyle(ButtonStyle.Danger)
      );

      await logChannel.send({ embeds: [embed], components: [row] }).catch(() => {});
    }

    await interaction.editReply('✅ Đơn của bạn đã được gửi thành công!');
    return true;
  }

  return false;
}

module.exports = { handleBot14Buttons, handleBot14Modals };
