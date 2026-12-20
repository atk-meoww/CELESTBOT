'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { closeTicket, handleCategorySelect } = require('../../utils/ticketManager');
const Ticket = require('../../models/Ticket');
const Giveaway = require('../../models/Giveaway');
const Suggestion = require('../../models/Suggestion');
const GuildConfig = require('../../models/GuildConfig');
const Profile = require('../../models/Profile');
const i18n = require('../../utils/i18n');
const { generateCaptchaCode, generateCaptchaImage } = require('../../utils/captcha');
const { activeGames } = require('../../utils/masoiEngine');
const { AttachmentBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

const captchaCache = new Map();

module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction) {

    let currentLang = 'vi';
    if (interaction.guild) {
      const config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
      const profile = await Profile.findOne({ where: { userId: interaction.user.id, guildId: interaction.guild.id } });
      currentLang = (profile && profile.language && profile.language !== 'default') ? profile.language : (config?.language || 'vi');
    }
    interaction.lang = currentLang;
    interaction.i18n = i18n;

    const { handleMediaInteractions } = require('../../commands/ticket/mediaLogic');
    if (await handleMediaInteractions(interaction, client)) return;

    const { handleStaffInteractions } = require('../../commands/ticket/staffLogic');
    if (await handleStaffInteractions(interaction, client)) return;

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      const { isAdmin } = require('../../handlers/utils');
      if (command.category === 'Admin' && !isAdmin(interaction.user.id)) {
        return interaction.reply({ content: i18n.get(currentLang, 'errors.noPermission'), flags: 64 });
      }

      try {
        if (command.executeSlash) {
          await command.executeSlash(interaction, client);
        } else {
          await command.execute(interaction, [], client);
        }
      } catch (err) {
        if (!err.message?.includes('other side closed')) {
          console.error(`[Slash] Error in /${interaction.commandName}:`, err);
          try {
            const bugChannel = client.channels.cache.get('1533356022020964452');
            if (bugChannel) {
              const bugEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('🐛 Bug Report — Slash Command')
                .addFields(
                  { name: '📌 Lệnh', value: `\`/${interaction.commandName}\``, inline: true },
                  { name: '👤 User', value: `${interaction.user.tag} (\`${interaction.user.id}\`)`, inline: true },
                  { name: '📍 Server', value: interaction.guild ? `${interaction.guild.name} (\`${interaction.guild.id}\`)` : 'DM', inline: true },
                  { name: '❌ Lỗi', value: `\`\`\`\n${err.stack ? err.stack.substring(0, 1000) : err.message}\n\`\`\`` }
                )
                .setTimestamp();
              bugChannel.send({ embeds: [bugEmbed] }).catch(() => {});
            }
          } catch {}
        }
        const errEmbed = new EmbedBuilder()
          .setColor('#FF4757')
          .setDescription(i18n.get(currentLang, 'errors.errorOccurred') + `\n\`${err.message}\``)
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
        const errPayload = { embeds: [errEmbed], flags: 64 };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errPayload).catch(() => {});
        } else {
          await interaction.reply(errPayload).catch(() => {});
        }
      }
      return;
    }

    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'ticket_category_select') {
        if (client.user.id !== process.env.CLIENT_ID_13) return;
        try {
          await handleCategorySelect(interaction, client);
        } catch (err) {
          console.error('[Ticket] Category select error:', err);
          await interaction.reply({ content: `❌ Lỗi: ${err.message}`, flags: 64 }).catch(() => {});
        }
      }
      return;
    }

    if (interaction.isButton()) {
      const id = interaction.customId;

      if (id.startsWith('masoi_')) {
        const game = activeGames.get(interaction.channelId);
        if (!game) {
          return interaction.reply({ content: '❌ Không có sảnh nào đang mở ở đây!', flags: 64 });
        }

        if (id === 'masoi_join') {
          const success = game.addPlayer(interaction.user);
          if (success) {
            const embed = EmbedBuilder.from(interaction.message.embeds[0]);
            embed.setFooter({ text: `Số người hiện tại: ${game.players.size}` });
            await interaction.update({ embeds: [embed] }).catch(() => {});
            return interaction.followUp({ content: `✅ <@${interaction.user.id}> đã tham gia sảnh!`, flags: 64 }).catch(() => {});
          } else {
            return interaction.reply({ content: '❌ Tham gia thất bại (bạn đã ở trong sảnh hoặc game đã bắt đầu).', flags: 64 });
          }
        }
        if (id === 'masoi_leave') {
          const res = game.removePlayer(interaction.user.id);
          if (res === 'HOST') return interaction.reply({ content: '❌ Chủ sảnh không thể rời đi. Vui lòng hủy sảnh thay vì rời.', flags: 64 });
          if (res === true) {
            const embed = EmbedBuilder.from(interaction.message.embeds[0]);
            embed.setFooter({ text: `Số người hiện tại: ${game.players.size}` });
            await interaction.update({ embeds: [embed] }).catch(() => {});
            return interaction.followUp({ content: `👋 <@${interaction.user.id}> đã rời sảnh.`, flags: 64 }).catch(() => {});
          }
          return interaction.reply({ content: '❌ Không thể rời (Game đã bắt đầu hoặc bạn chưa tham gia).', flags: 64 });
        }
        if (id === 'masoi_start') {
          if (game.host.id !== interaction.user.id) return interaction.reply({ content: '❌ Chỉ chủ sảnh mới có quyền bắt đầu!', flags: 64 });
          if (game.players.size < 4) return interaction.reply({ content: '❌ Cần tối thiểu 4 người chơi!', flags: 64 });
          
          await interaction.update({ components: [] }).catch(() => {});
          await interaction.followUp('🔄 Đang khởi động game...').catch(() => {});
          await game.start();
          return;
        }
      }

      if (id === 'verify_captcha_btn') {
        const config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (!config || !config.captchaEnabled || !config.captchaRoleId) {
          return interaction.reply({ content: '❌ Hệ thống Captcha chưa được cấu hình hoặc đã tắt!', flags: 64 });
        }

        const member = await interaction.guild.members.fetch(interaction.user.id);
        if (member.roles.cache.has(config.captchaRoleId)) {
          return interaction.reply({ content: '✅ Bạn đã xác thực trước đó rồi!', flags: 64 });
        }

        const code = generateCaptchaCode(6);
        captchaCache.set(interaction.user.id, code);

        setTimeout(() => captchaCache.delete(interaction.user.id), 5 * 60 * 1000);
        const imageBuffer = generateCaptchaImage(code);
        const attachment = new AttachmentBuilder(imageBuffer, { name: 'captcha.png' });

        const embed = new EmbedBuilder()
          .setColor('#7B2FBE')
          .setTitle('🔓 Mã Xác Thực Captcha')
          .setDescription('Vui lòng ghi nhớ đoạn mã trong hình dưới đây, sau đó bấm nút **Nhập mã Captcha**.')
          .setImage('attachment://captcha.png')
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

        const submitBtn = new ButtonBuilder()
          .setCustomId('submit_captcha_btn')
          .setLabel('Nhập mã Captcha')
          .setStyle(ButtonStyle.Primary);

        const row = new ActionRowBuilder().addComponents(submitBtn);

        return interaction.reply({ embeds: [embed], files: [attachment], components: [row], flags: 64 });
      }

      if (id === 'submit_captcha_btn') {
        if (!captchaCache.has(interaction.user.id)) {
          return interaction.reply({ content: '❌ Phiên xác thực đã hết hạn, vui lòng yêu cầu mã mới.', flags: 64 });
        }

        const modal = new ModalBuilder()
          .setCustomId('captcha_modal_submit')
          .setTitle('Nhập mã Xác thực Captcha');

        const input = new TextInputBuilder()
          .setCustomId('captcha_input')
          .setLabel('Mã Captcha (phân biệt hoa/thường)')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMaxLength(6)
          .setMinLength(6);

        const row = new ActionRowBuilder().addComponents(input);
        modal.addComponents(row);

        return interaction.showModal(modal);
      }

      if (id.startsWith('approve_') || id.startsWith('deny_')) {
        const Economy = require('../../models/Economy');
        const fs = require('fs');
        const path = require('path');
        const action = id.startsWith('approve_') ? 'approve' : 'deny';
        const orderId = id.substring(action.length + 1);
        
        function isMod(userId) {
          try {
            const staffFile = path.join(__dirname, '..', '..', '..', 'config', 'stela_staff.json');
            if (!fs.existsSync(staffFile)) return false;
            const staff = JSON.parse(fs.readFileSync(staffFile, 'utf8'));
            return staff.admins.includes(userId) || staff.moderators.includes(userId);
          } catch (e) { return false; }
        }

        const isOwner = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
        if (!isOwner && !isMod(interaction.user.id)) {
          return interaction.reply({ content: '❌ Bạn không thuộc đội ngũ Ban Quản Trị (Staff) để thực hiện duyệt đơn này!', flags: 64 });
        }

        const pendingFile = path.join(__dirname, '..', '..', '..', 'config', 'stela_pending.json');
        let pendingData = {};
        if (fs.existsSync(pendingFile)) pendingData = JSON.parse(fs.readFileSync(pendingFile, 'utf8'));
        
        const order = pendingData[orderId];
        if (!order) return interaction.reply({ content: '❌ Đơn hàng này không tồn tại hoặc đã được xử lý từ trước!', flags: 64 });

        delete pendingData[orderId];
        fs.writeFileSync(pendingFile, JSON.stringify(pendingData, null, 2));

        const disabledRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`approve_${orderId}`).setLabel('ĐÃ XỬ LÝ').setStyle(ButtonStyle.Secondary).setDisabled(true),
          new ButtonBuilder().setCustomId(`deny_${orderId}`).setLabel('ĐÃ XỬ LÝ').setStyle(ButtonStyle.Secondary).setDisabled(true)
        );

        const rate = parseInt(process.env.RATE) || 1000;
        const pointsEarned = Math.floor(order.amount / rate);
        const userChan = client.channels.cache.get(order.channelId);

        if (action === 'approve') {
          const [data] = await Economy.findOrCreate({
            where: { userId: order.userId, guildId: order.guildId || 'global' },
            defaults: { balance: 0, bank: 0 }
          });
          data.balance = Number(data.balance) + pointsEarned;
          await data.save();

          const staffEmbed = new EmbedBuilder().setColor(0x00FF00).setTitle('🌟 ĐƠN ĐÃ DUYỆT THÀNH CÔNG 🌟')
            .setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n✅ Người duyệt: <@${interaction.user.id}>\n👤 Người mua: <@${order.userId}>\n💰 Số tiền: **${order.amount.toLocaleString()} VNĐ**\n⭐ Số xu cấp phát: \`+${pointsEarned.toLocaleString()}\` Coin\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`);
          await interaction.update({ embeds: [staffEmbed], components: [disabledRow] });

          if (userChan) {
            const title = order.type === 'card' ? 'Nạp Thẻ Thành Công' : 'Nạp Tiền Bank Thành Công';
            const desc = order.type === 'card'
              ? `🎉 Chúc mừng <@${order.userId}>, thẻ cào mệnh giá **${order.amount.toLocaleString()}đ** của bạn đã được duyệt thành công!\n💰 Tài khoản được cộng: **+${pointsEarned.toLocaleString()} Coin**`
              : `🎉 Hệ thống ghi nhận hóa đơn chuyển khoản ngân hàng trị giá **${order.amount.toLocaleString()}đ** thành công!\n💰 Tài khoản được cộng: **+${pointsEarned.toLocaleString()} Coin**`;
            const userEmbed = new EmbedBuilder().setColor(0x00FF00).setTitle(`🌟 STELA NETWORK | ${title.toUpperCase()} 🌟`)
              .setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n${desc}\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`).setFooter({ text: 'CelestSMP Auto-System • Hệ thống vận hành tự động' }).setTimestamp();
            userChan.send({ content: `<@${order.userId}>`, embeds: [userEmbed] });
          }
        } else {
          const staffEmbed = new EmbedBuilder().setColor(0xFF3333).setTitle('🌟 ĐƠN ĐÃ BỊ HỦY BỎ 🌟')
            .setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n❌ Người hủy đơn: <@${interaction.user.id}>\n👤 Người gửi đơn: <@${order.userId}>\n💰 Số tiền: **${order.amount.toLocaleString()} VNĐ**\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`);
          await interaction.update({ embeds: [staffEmbed], components: [disabledRow] });

          if (userChan) {
            const title = order.type === 'card' ? 'Nạp Thẻ Thất Bại' : 'Hóa Đơn Bank Bị Từ Chối';
            const desc = order.type === 'card'
              ? `❌ Rất tiếc <@${order.userId}>, thẻ cào của bạn đã bị từ chối!\n⚠️ **Lý do:** Thẻ bị lỗi, sai mệnh giá, hoặc mã thẻ/serial đã được sử dụng từ trước.`
              : `❌ <@${order.userId}>, hóa đơn chuyển khoản của bạn đã bị Staff từ chối duyệt.\n⚠️ **Lý do:** Nội dung ghi chú sai, số tiền chuyển không khớp, hoặc ảnh bill giả mạo.`;
            const userEmbed = new EmbedBuilder().setColor(0xFF3333).setTitle(`🌟 STELA NETWORK | ${title.toUpperCase()} 🌟`)
              .setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n${desc}\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`).setFooter({ text: 'CelestSMP Auto-System • Hệ thống vận hành tự động' }).setTimestamp();
            userChan.send({ content: `<@${order.userId}>`, embeds: [userEmbed] });
          }
        }
        return;
      }

      if (id === 'ticket_claim') {
        if (client.user.id !== process.env.CLIENT_ID_13) return;
        const { PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
        const hasPermission = interaction.member.permissionsIn(interaction.channel).has(PermissionFlagsBits.ManageMessages);
        if (!hasPermission) {
          return interaction.reply({ content: '❌ Bạn không có quyền nhận ticket này!', flags: 64 });
        }
        
        const oldEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
        oldEmbed.addFields({ name: '🛠️ Đã nhận bởi', value: `<@${interaction.user.id}>`, inline: true });
        oldEmbed.setColor('#00D26A');
        
        const claimedBtn = new ButtonBuilder()
          .setCustomId('ticket_claim_disabled')
          .setLabel('Đã Nhận')
          .setStyle(ButtonStyle.Success)
          .setDisabled(true);
          
        const closeBtn = new ButtonBuilder()
          .setCustomId('ticket_close_confirm')
          .setLabel('🔒 Đóng Ticket')
          .setStyle(ButtonStyle.Danger);

        const actionRow = new ActionRowBuilder().addComponents(claimedBtn, closeBtn);

        await interaction.update({ embeds: [oldEmbed], components: [actionRow] });
        await interaction.channel.send(`✅ **${interaction.user.displayName}** đã nhận hỗ trợ ticket này!`);
        return;
      }

      if (id === 'ticket_close_confirm') {
        if (client.user.id !== process.env.CLIENT_ID_13) return;
        const { canCloseTicket } = require('../../utils/ticketManager');
        if (!canCloseTicket(interaction.member)) {
          return interaction.reply({ content: '❌ Chỉ Staff (những người có Role cấu hình trong .env) mới có quyền đóng Ticket này!', flags: 64 });
        }
        const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
        const modal = new ModalBuilder()
          .setCustomId('ticket_close_modal')
          .setTitle('Đóng Ticket');
        
        const reasonInput = new TextInputBuilder()
          .setCustomId('close_reason')
          .setLabel('Lý do đóng ticket (Không bắt buộc)')
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(false)
          .setMaxLength(500);
          
        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
        try {
          await interaction.showModal(modal);
        } catch (e) {
          if (e.code !== 10062) console.error('[Ticket Close Modal] Error:', e);
        }
        return;
      }

      if (id.startsWith('ticket_rate_')) {
        if (client.user.id !== process.env.CLIENT_ID_13) return;
        const parts = id.split('_');
        const rating = parseInt(parts[2]);
        const ticketName = parts.slice(3).join('_') || 'Không rõ';

        try {

          const oldEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
          await interaction.update({ content: `✅ Cảm ơn bạn đã đánh giá **${rating}⭐**!`, embeds: [oldEmbed], components: [] }).catch(() => {});

          try {
            const TicketRating = require('../../models/TicketRating');
            await TicketRating.create({
              guildId: interaction.guildId || 'DM',
              ticketName: ticketName,
              userId: interaction.user.id,
              rating: rating
            });
          } catch (dbErr) {
            console.error('[Ticket Rating DB Error]', dbErr.message);
          }

          const ownerId = process.env.OWNER_ID;
          if (ownerId) {
            const bot1 = (client.cluster && client.cluster.client1) ? client.cluster.client1 : client;
            const owner = await bot1.users.fetch(ownerId).catch(() => null);
            if (owner) {
              let color = '#F9CA24';
              if (rating >= 4) color = '#00D26A';
              else if (rating <= 2) color = '#FF4757';

              const ratingEmbed = new EmbedBuilder()
                .setColor(color)
                .setTitle('⭐ Đánh Giá Ticket Mới')
                .addFields(
                  { name: 'Kênh Ticket', value: ticketName, inline: true },
                  { name: 'Người đánh giá', value: `${interaction.user.tag} (<@${interaction.user.id}>)`, inline: true },
                  { name: 'Số sao', value: `${rating} ⭐`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
              await owner.send({ embeds: [ratingEmbed] }).catch(() => {});
            }
          }
        } catch (err) {
          console.error('[Ticket Rating Error]', err.message);
        }
        return;
      }

      if (id.startsWith('giveaway_enter_')) {
        const messageId = id.replace('giveaway_enter_', '');
        try {
          const giveaway = await Giveaway.findOne({ where: { messageId, ended: false } });
          if (!giveaway) return interaction.reply({ content: '❌ Giveaway đã kết thúc hoặc không tồn tại!', flags: 64 });
          
          let participants = giveaway.participants;
          if (participants.includes(interaction.user.id)) {
            return interaction.reply({ content: '⚠️ Bạn đã tham gia giveaway này rồi!', flags: 64 });
          }
          
          participants.push(interaction.user.id);
          giveaway.participants = participants;
          await giveaway.save();
          
          await interaction.reply({ content: `✅ Bạn đã tham gia giveaway **${giveaway.prize}**! Có tổng **${giveaway.participants.length}** người tham gia.`, flags: 64 });

          try {
            const msg = await interaction.channel.messages.fetch(messageId);
            if (msg && msg.embeds.length > 0) {
              const oldEmbed = msg.embeds[0];
              const newEmbed = EmbedBuilder.from(oldEmbed)
                .spliceFields(oldEmbed.fields.findIndex(f => f.name === '👥 Tham gia'), 1, { name: '👥 Tham gia', value: `${giveaway.participants.length} người`, inline: true });
              await msg.edit({ embeds: [newEmbed] });
            }
          } catch (e) {
            console.error('[Giveaway Edit]', e.message);
          }
        } catch (err) {
          await interaction.reply({ content: `❌ Lỗi: ${err.message}`, flags: 64 }).catch(() => {});
        }
        return;
      }

      if (id.startsWith('rr_toggle_')) {
        const roleId = id.replace('rr_toggle_', '');
        try {
          const role = interaction.guild.roles.cache.get(roleId);
          if (!role) return interaction.reply({ content: '❌ Role này không còn tồn tại trên server.', flags: 64 });

          const hasRole = interaction.member.roles.cache.has(roleId);
          if (hasRole) {
            await interaction.member.roles.remove(roleId);
            return interaction.reply({ content: `✅ Đã gỡ Role **${role.name}** khỏi bạn.`, flags: 64 });
          } else {
            await interaction.member.roles.add(roleId);
            return interaction.reply({ content: `✅ Bạn đã nhận được Role **${role.name}**!`, flags: 64 });
          }
        } catch (err) {
          return interaction.reply({ content: `❌ Không thể thay đổi Role: Bot có thể thiếu quyền hoặc Role này cao hơn Role của Bot.`, flags: 64 });
        }
      }

      if (id.startsWith('suggest_approve_') || id.startsWith('suggest_reject_')) {
        if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
          return interaction.reply({ content: '❌ Chỉ có Quản trị viên mới có thể duyệt hoặc từ chối đề xuất!', flags: 64 });
        }
        await interaction.deferUpdate();
        const isApprove = id.startsWith('suggest_approve_');
        const suggestionId = id.replace(isApprove ? 'suggest_approve_' : 'suggest_reject_', '');
        try {
          const suggestion = await Suggestion.findByPk(suggestionId);
          if (!suggestion) return interaction.followUp({ content: '❌ Không tìm thấy đề xuất!', flags: 64 });
          suggestion.status = isApprove ? 'APPROVED' : 'REJECTED';
          suggestion.handledBy = interaction.user.id;
          await suggestion.save();

          try {
            const author = await client.users.fetch(suggestion.userId);
            const dmEmbed = new EmbedBuilder()
              .setColor(isApprove ? '#00D26A' : '#FF4757')
              .setTitle(isApprove ? '✅ Đề Xuất Được Duyệt' : '❌ Đề Xuất Bị Từ Chối')
              .setDescription(`Đề xuất của bạn đã được ${isApprove ? 'duyệt' : 'từ chối'} bởi <@${interaction.user.id}>.`)
              .addFields({ name: '📝 Nội dung', value: suggestion.content })
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
            await author.send({ embeds: [dmEmbed] });
          } catch {}

          const originalEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
          originalEmbed.setColor(isApprove ? '#00D26A' : '#FF4757');
          if (originalEmbed.data.fields) {
            originalEmbed.data.fields = originalEmbed.data.fields.map(f => {
              if (f.name === '📊 Trạng thái') {
                f.value = isApprove ? '✅ Đã duyệt' : '❌ Bị từ chối';
              }
              return f;
            });
          }

          await interaction.editReply({ embeds: [originalEmbed], components: [] });

          await interaction.followUp({
            embeds: [new EmbedBuilder()
              .setColor(isApprove ? '#00D26A' : '#FF4757')
              .setDescription(`${isApprove ? '✅ Đã duyệt' : '❌ Đã từ chối'} đề xuất.`)
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })],
            flags: 64
          });
        } catch (err) {
          await interaction.followUp({ content: `❌ Lỗi: ${err.message}`, flags: 64 }).catch(() => {});
        }
        return;
      }

      const { handleBot14Interactions } = require('../../handlers/bot14Interactions');
      if (await handleBot14Interactions(interaction, client)) return;

      const { handleBot14Buttons } = require('../../handlers/bot14Interactions');
      if (await handleBot14Buttons(interaction, client)) return;

      if (id.startsWith('backup_restore_confirm_')) {
        const parts = id.replace('backup_restore_confirm_', '').split('_');
        const actorId = parts.pop();
        const backupId = parts.join('_');
        if (interaction.user.id !== actorId) {
          return interaction.reply({ content: '❌ Chỉ người dùng lệnh mới có thể xác nhận!', flags: 64 });
        }
        try {
          await interaction.update({ content: '♻️ Đang khôi phục... quá trình này có thể mất một lúc.', embeds: [], components: [] });
          const { restoreBackup } = require('../../utils/backupService');
          const ModLog = require('../../models/ModLog');
          const { sendLog } = require('../../handlers/utils');

          const result = await restoreBackup(interaction.guild, backupId, { actorTag: interaction.user.tag });
          await ModLog.create({
            guildId: interaction.guild.id, userId: interaction.user.id, moderatorId: interaction.user.id,
            action: 'RESTORE', reason: `Khôi phục backup #${backupId}`, active: false
          }).catch(() => {});

          const embed = new EmbedBuilder()
            .setColor(result.errors.length ? '#F59E0B' : '#00D26A')
            .setTitle('♻️ Khôi Phục Hoàn Tất')
            .addFields(
              { name: '🎭 Role đã tạo', value: result.rolesCreated.length ? result.rolesCreated.join(', ').slice(0, 1000) : 'Không có (đã đủ)', inline: false },
              { name: '📺 Kênh đã tạo', value: result.channelsCreated.length ? result.channelsCreated.join(', ').slice(0, 1000) : 'Không có (đã đủ)', inline: false },
              { name: '🌐 @everyone', value: result.everyoneRestored ? '✅ Đã khôi phục quyền' : 'Không đổi', inline: false },
              ...(result.errors.length ? [{ name: '⚠️ Lỗi', value: result.errors.slice(0, 10).join('\n').slice(0, 1000), inline: false }] : [])
            )
            .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();

          await interaction.editReply({ content: null, embeds: [embed] });
          await sendLog(client, embed);
        } catch (err) {
          await interaction.followUp({ content: `❌ Lỗi khôi phục: ${err.message}`, flags: 64 }).catch(() => {});
        }
        return;
      }
      if (id === 'backup_restore_cancel') return;

      if (id.startsWith('massunban_confirm_')) {
        const actorId = id.replace('massunban_confirm_', '');
        if (interaction.user.id !== actorId) {
          return interaction.reply({ content: '❌ Chỉ người dùng lệnh mới có thể xác nhận!', flags: 64 });
        }
        const pending = client._pendingMassUnban?.get(actorId);
        if (!pending || pending.guildId !== interaction.guild.id) {
          return interaction.update({ content: '❌ Yêu cầu đã hết hạn, vui lòng chạy lại lệnh.', embeds: [], components: [] });
        }
        client._pendingMassUnban.delete(actorId);

        try {
          await interaction.update({ content: `🔓 Đang gỡ ban ${pending.bans.length} người... quá trình này có thể mất vài phút.`, embeds: [], components: [] });
          const { bulkUnban } = require('../../utils/moderationActions');
          const ModLog = require('../../models/ModLog');
          const { sendLog } = require('../../handlers/utils');

          const { success, failed } = await bulkUnban(interaction.guild, pending.bans, {
            reason: `${interaction.user.tag}: ${pending.reason}`,
            onProgress: async (done, total) => {
              await interaction.editReply({ content: `🔓 Đang gỡ ban... (${done}/${total})` }).catch(() => {});
            }
          });

          if (success.length) {
            await ModLog.bulkCreate(success.map(u => ({
              guildId: interaction.guild.id, userId: u.id, moderatorId: interaction.user.id,
              action: 'UNBAN', reason: pending.reason, active: false
            }))).catch(() => {});
          }

          const resultEmbed = new EmbedBuilder()
            .setColor(failed.length ? '#F59E0B' : '#00D26A')
            .setTitle('🔓 Mass Unban Hoàn Tất')
            .addFields(
              { name: '✅ Thành công', value: `${success.length} người`, inline: true },
              { name: '❌ Thất bại',   value: `${failed.length} người`, inline: true },
              { name: '📝 Lý do',      value: pending.reason, inline: false }
            )
            .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();

          await interaction.editReply({ content: null, embeds: [resultEmbed] });
          await sendLog(client, resultEmbed);
        } catch (err) {
          await interaction.followUp({ content: `❌ Lỗi mass unban: ${err.message}`, flags: 64 }).catch(() => {});
        }
        return;
      }
      if (id === 'massunban_cancel') {
        await interaction.update({
          content: null,
          embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('✅ Đã hủy mass unban.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })],
          components: []
        }).catch(() => {});
        return;
      }

      if (id.startsWith('nuke_confirm_')) {
        const channelId = id.replace('nuke_confirm_', '');
        if (interaction.channel.id !== channelId) return;
        const channel = interaction.channel;
        const { name, parentId, position, permissionOverwrites } = channel;
        try {
          await interaction.reply({ content: '💥 Đang nuke kênh...' });
          const newChannel = await channel.clone({ name, parent: parentId, position, permissionOverwrites: permissionOverwrites.cache });
          await channel.delete().catch(() => {});
          await newChannel.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('💥 Kênh Đã Bị Nuke!').setDescription(`Thực hiện bởi <@${interaction.user.id}>`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] });
        } catch (err) {
          await interaction.followUp({ content: `❌ ${err.message}`, flags: 64 }).catch(() => {});
        }
        return;
      }
    }

    if (interaction.isModalSubmit()) {
      const { handleBot14Modals } = require('../../handlers/bot14Interactions');
      if (await handleBot14Modals(interaction, client)) return;

      if (interaction.customId === 'ticket_close_modal') {
        if (client.user.id !== process.env.CLIENT_ID_13) return;
        const reason = interaction.fields.getTextInputValue('close_reason') || 'Không có lý do';
        try {
          if (interaction.message) await interaction.message.edit({ components: [] }).catch(() => {});
          await interaction.reply({ content: '🔒 Đang đóng ticket...', flags: 0 });
          const { closeTicket } = require('../../utils/ticketManager');
          await closeTicket(interaction.channel, interaction.user, client, null, reason);
        } catch (err) {
          if (err.message === 'Kênh này không phải ticket!') {
            await interaction.followUp({ content: '❌ Kênh này không phải ticket!', flags: 64 }).catch(() => {});
          } else {
            await interaction.followUp({ content: `❌ ${err.message}`, flags: 64 }).catch(() => {});
          }
        }
        return;
      }

      if (interaction.customId === 'captcha_modal_submit') {
        const inputCode = interaction.fields.getTextInputValue('captcha_input');
        const expectedCode = captchaCache.get(interaction.user.id);

        if (!expectedCode) {
          return interaction.reply({ content: '❌ Phiên xác thực đã hết hạn.', flags: 64 });
        }

        if (inputCode !== expectedCode) {
          captchaCache.delete(interaction.user.id);
          return interaction.reply({ content: '❌ Sai mã Captcha! Vui lòng bấm "Bắt Đầu Xác Thực" để lấy mã mới.', flags: 64 });
        }

        captchaCache.delete(interaction.user.id);
        
        const config = await GuildConfig.findOne({ where: { guildId: interaction.guild.id } });
        if (config && config.captchaRoleId) {
          try {
            const member = await interaction.guild.members.fetch(interaction.user.id);
            await member.roles.add(config.captchaRoleId);
            return interaction.reply({ content: '✅ Xác thực thành công! Bạn đã được cấp quyền truy cập Server.', flags: 64 });
          } catch (err) {
            console.error('[Captcha] Lỗi cấp role:', err);
            return interaction.reply({ content: '❌ Có lỗi xảy ra khi cấp Role, vui lòng liên hệ Admin.', flags: 64 });
          }
        } else {
          return interaction.reply({ content: '❌ Lỗi: Hệ thống chưa được cấu hình role.', flags: 64 });
        }
      }
    }

    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (command?.autocomplete) {
        await command.autocomplete(interaction, client).catch(() => {});
      }
    }
  }
};
