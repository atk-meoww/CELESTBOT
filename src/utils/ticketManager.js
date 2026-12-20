'use strict';
const { PermissionFlagsBits, EmbedBuilder, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const Ticket = require('../models/Ticket');
const { generateTranscript } = require('./transcript');
const categories = require('../../config/categories.json');

const _closingTickets = new Set();

function canCloseTicket(member) {
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
  const allowedRoles = [
    process.env.TICKET_ADMIN_ROLE_ID,
    process.env.TICKET_HELPER_ROLE_ID,
    process.env.TICKET_PLC_ROLE_ID
  ].filter(Boolean);
  return member.roles.cache.some(r => allowedRoles.includes(r.id));
}


async function closeTicket(channel, user, client, ticketDoc, reason = 'Không có lý do') {

  if (_closingTickets.has(channel.id)) return;
  _closingTickets.add(channel.id);

  try {
    if (!ticketDoc || typeof ticketDoc.update !== 'function') {
      ticketDoc = await Ticket.findOne({ where: { channelId: channel.id } });
    }

    if (!ticketDoc) {
      ticketDoc = {
        userId: null,
        category: 'Orphaned',
        status: 'open',
        update: async () => {}
      };
    }

    if (ticketDoc.status !== 'closed') {
      await ticketDoc.update({ status: 'closed', closedAt: new Date(), lastActivity: new Date() });
    }

    await channel.send({ embeds: [new EmbedBuilder().setColor('#ff4757').setTitle('🔒 Ticket Đang Đóng...').setDescription('Đang trích xuất lịch sử chat và xoá kênh...').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] }).catch(() => {});

  const channelName = channel.name;
  const guildName   = channel.guild?.name || 'Server';

  let transcriptBuffer = null;
  try { transcriptBuffer = await generateTranscript(channel); } catch (e) { console.error('[Transcript Error]', e); }

  try {
    if (ticketDoc.userId) {
      try {
        const creator = await client.users.fetch(ticketDoc.userId);
        const dmPayload = {
          embeds: [new EmbedBuilder()
            .setColor('#7B2FBE')
            .setTitle('🎫 Ticket Đã Đóng')
            .setDescription(`Ticket của bạn trong **${guildName}** đã được đóng bởi ${user.tag}.\n\n📝 **Lý do:** ${reason}\n\n💬 Vui lòng đánh giá chất lượng hỗ trợ bằng cách chọn số sao bên dưới!`)
            .addFields({ name: '📋 Danh mục', value: ticketDoc.category || 'Không rõ', inline: true })
            .setTimestamp()
            .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
        };
        const ratingRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`ticket_rate_1_${channelName}`).setLabel('1⭐ Tệ').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId(`ticket_rate_2_${channelName}`).setLabel('2⭐').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId(`ticket_rate_3_${channelName}`).setLabel('3⭐ Tạm').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId(`ticket_rate_4_${channelName}`).setLabel('4⭐').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId(`ticket_rate_5_${channelName}`).setLabel('5⭐ Tốt').setStyle(ButtonStyle.Secondary)
        );
        dmPayload.components = [ratingRow];
        await creator.send(dmPayload).catch(() => {});
      } catch (e) { console.error('[Ticket DM Critical Error]', e); }
    }

    const GuildConfig = require('../models/GuildConfig');
    const gc = await GuildConfig.findOne({ where: { guildId: channel.guild.id } });
    const logChannelId = process.env.TICKET_LOG_CHANNEL || gc?.staffLogChannel || gc?.logChannel;

    if (logChannelId) {
      let logCh = client.channels.cache.get(logChannelId);
      if (!logCh) {
        try {
          logCh = await client.channels.fetch(logChannelId);
        } catch (e) {
          console.error(`[Ticket Log] Không thể fetch kênh log (${logChannelId}):`, e.message);
        }
      }

      if (logCh && logCh.isTextBased()) {
        const logPayload = {
          embeds: [new EmbedBuilder()
            .setColor('#ff4757')
            .setTitle('📋 Ticket Closed')
            .addFields(
              { name: 'Ticket',    value: channelName || 'Không rõ',                          inline: true },
              { name: 'Closed By', value: user.tag || 'System',                               inline: true },
              { name: 'Reason',    value: reason || 'Không có lý do',                         inline: true },
              { name: 'Category',  value: ticketDoc.category || 'Không rõ',                   inline: true },
              { name: 'Creator',   value: ticketDoc.userId ? `<@${ticketDoc.userId}>` : 'Không rõ', inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
        };

        if (transcriptBuffer) {
          try {
            const zlib = require('zlib');
            const compressed = zlib.gzipSync(Buffer.from(transcriptBuffer));
            logPayload.files = [new AttachmentBuilder(compressed, { name: `transcript-${channelName}.html.gz` })];
          } catch (e) {
            console.error('[Transcript Attachment Error]', e.message);
          }
        }

        let sent = false;
        for (let i = 0; i < 3; i++) {
          try {
            await logCh.send(logPayload);
            sent = true;
            break;
          } catch (e) {
            console.error(`[Ticket Log Send Error - Attempt ${i + 1}]`, e.message);
            if (i === 0 && logPayload.files?.length) {
              logPayload.files = [];
            }
            await new Promise(r => setTimeout(r, 2000 * (i + 1)));
          }
        }
        if (!sent) console.error('[Ticket Log] Thất bại khi gửi log sau 3 lần thử.');
      } else if (logCh) {
        console.error(`[Ticket Log] Kênh ${logChannelId} không phải text channel (type: ${logCh.type})`);
      }
    } else {
      console.error('[Ticket Log] Không tìm thấy TICKET_LOG_CHANNEL trong biến môi trường hoặc GuildConfig.');
    }
  } catch (bgErr) {
    console.error('[Ticket Log Background Error]', bgErr.message);
  }

  channel.delete().catch(() => {});
  _closingTickets.delete(channel.id);

  } catch (err) {
    _closingTickets.delete(channel.id);
    throw err;
  }
}

async function handleCategorySelect(interaction, client) {
  const selectedValue = interaction.values[0];
  const category = categories.find(c => c.value === selectedValue);
  if (!category) return interaction.reply({ content: '❌ Danh mục không hợp lệ!', flags: 64 });

  await interaction.deferReply({ flags: 64 });

  const { Op } = require('sequelize');
  const existing = await Ticket.findOne({
    where: { guildId: interaction.guild.id, userId: interaction.user.id, status: { [Op.in]: ['open', 'pending', 'resolved'] } }
  });
  if (existing) {

    let existingCh = interaction.guild.channels.cache.get(existing.channelId);
    if (!existingCh) {
      try { existingCh = await interaction.guild.channels.fetch(existing.channelId); } catch {}
    }
    if (existingCh) {
      return interaction.editReply({ content: `❌ Bạn đã có ticket đang mở: <#${existing.channelId}>` });
    }

    await existing.update({ status: 'closed', closedAt: new Date() });
  }

  const discordCategory = interaction.guild.channels.cache.get(category.categoryId)
    || null;

  const safeUsername = interaction.user.username.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'user';
  const channelName  = `ticket-${safeUsername}-${Date.now().toString().slice(-4)}`;

  let channel;
  let pingRoles = [];
  try {
    const overwrites = [
      { id: interaction.guild.id, deny:  [PermissionFlagsBits.ViewChannel] },
      { id: interaction.user.id,  allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      },

      { id: client.user.id, allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ManageChannels,
          PermissionFlagsBits.ManageMessages
        ]
      }
    ];

    if (category.supportRoles && Array.isArray(category.supportRoles)) {
      for (const roleKey of category.supportRoles) {
        let roleId = roleKey;
        if (roleKey === 'ADMIN_ROLE_ID') roleId = process.env.TICKET_ADMIN_ROLE_ID;
        if (roleKey === 'HELPER_ROLE_ID') roleId = process.env.TICKET_HELPER_ROLE_ID;
        if (roleKey === 'PLC_ROLE_ID') roleId = process.env.TICKET_PLC_ROLE_ID;
        if (roleKey === 'MEDIA_ROLE_ID') roleId = process.env.TICKET_MEDIA_ROLE_ID;

        if (!roleId || roleId.startsWith('ROLE_ID_') || roleId.includes('ROLE_ID')) continue;
        
        pingRoles.push(roleId);
        
        overwrites.push({
          id: roleId,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory
          ]
        });
      }
    }

    channel = await interaction.guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: discordCategory?.id ?? null,
      permissionOverwrites: overwrites
    });
  } catch (err) {
    console.error('[Ticket] Lỗi tạo kênh:', err.message);
    return interaction.editReply({ content: `❌ Không thể tạo kênh ticket: \`${err.message}\`` });
  }

  await Ticket.create({
    guildId:      interaction.guild.id,
    channelId:    channel.id,
    userId:       interaction.user.id,
    category:     category.label,
    status:       'open',
    lastActivity: new Date()
  });

  const closeBtn = new ButtonBuilder()
    .setCustomId('ticket_close_confirm')
    .setLabel('🔒 Đóng Ticket')
    .setStyle(ButtonStyle.Danger);

  const claimBtn = new ButtonBuilder()
    .setCustomId('ticket_claim')
    .setLabel('🙋 Nhận Hỗ Trợ')
    .setStyle(ButtonStyle.Success);

  let mentionText = `<@${interaction.user.id}>`;
  if (pingRoles.length > 0) {
    mentionText += ' ' + pingRoles.map(id => `<@&${id}>`).join(' ');
  }

  const componentsArr = [claimBtn, closeBtn];
  let imageUrl = null;

  if (category.value === 'ung_tuyen_media') {
    imageUrl = 'https://media.discordapp.net/attachments/1526444410827702424/1537290136033960076/image.png?ex=6a7e8081&is=6a7d2f01&hm=9ced15c7b0fc1371bbc5f6fadf1888b5f24458b47f480ec40b3456b43440aa04&=&format=webp&quality=lossless&width=1536&height=879';
    const fillInfoBtn = new ButtonBuilder()
      .setCustomId('media_fill_info')
      .setLabel('📝 Điền thông tin')
      .setStyle(ButtonStyle.Primary);
    componentsArr.unshift(fillInfoBtn);
  } else if (category.value === 'ung_tuyen') {
    const policeBtn = new ButtonBuilder()
      .setCustomId('staff_apply_police')
      .setLabel('👮 Ứng Tuyển Police')
      .setStyle(ButtonStyle.Primary);
    const helperBtn = new ButtonBuilder()
      .setCustomId('staff_apply_helper')
      .setLabel('🛡️ Ứng Tuyển Helper')
      .setStyle(ButtonStyle.Primary);
    componentsArr.unshift(policeBtn, helperBtn);
  }

  const embed = new EmbedBuilder()
    .setColor('#7B2FBE')
    .setTitle(`${category.emoji} ${category.label}`)
    .setDescription(
      `Chào **${interaction.user.displayName}**! Staff sẽ hỗ trợ sớm nhất.\n\n` +
      `**Mô tả:** ${category.description}\n\n` +
      `⚠️ **Không tin bất kỳ DM riêng nào!**`
    )
    .addFields(
      { name: '👤 Người tạo', value: `<@${interaction.user.id}>`, inline: true },
      { name: '📋 Danh mục',  value: category.label,              inline: true }
    )
    .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
    .setTimestamp();
  
  if (imageUrl) {
    embed.setImage(imageUrl);
  }

  await channel.send({
    content: mentionText,
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(...componentsArr)]
  }).catch(console.error);

  if (category.value === 'ung_tuyen') {
    try {
      const viLocale = require('../locales/vi.json');
      if (viLocale.nv && viLocale.nv.nv_1994) {
        await channel.send({ content: viLocale.nv.nv_1994 });
      }
    } catch (e) {
      console.error(e);
    }
  }

  await interaction.editReply({ content: `✅ Ticket đã tạo: <#${channel.id}>` });
}

async function addUserToTicket(channel, targetUser) {
  const ticket = await Ticket.findOne({ where: { channelId: channel.id } });
  if (!ticket) throw new Error('Kênh này không phải ticket!');
  await channel.permissionOverwrites.edit(targetUser, {
    ViewChannel: true, SendMessages: true, ReadMessageHistory: true
  });
}

async function removeUserFromTicket(channel, targetUser) {
  const ticket = await Ticket.findOne({ where: { channelId: channel.id } });
  if (!ticket) throw new Error('Kênh này không phải ticket!');
  await channel.permissionOverwrites.delete(targetUser);
}

module.exports = { closeTicket, handleCategorySelect, addUserToTicket, removeUserFromTicket, canCloseTicket };