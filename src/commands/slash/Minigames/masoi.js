'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { activeGames, WerewolfGame } = require('../../../utils/masoiEngine');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('masoi')
    .setDescription('Chơi ma sói siêu trí tuệ')
    .addStringOption(option =>
      option.setName('action')
        .setDescription('Hành động bạn muốn thực hiện')
        .setRequired(true)
        .addChoices(
          { name: 'setup (Cài đặt kênh)', value: 'setup' },
          { name: 'create (Tạo sảnh)', value: 'create' },
          { name: 'join (Tham gia)', value: 'join' },
          { name: 'start (Bắt đầu)', value: 'start' },
          { name: 'leave (Rời sảnh)', value: 'leave' },
          { name: 'cancel (Hủy sảnh)', value: 'cancel' }
        )
    ),
  category: 'Minigames',
  cooldown: 3,

  async execute(interaction, client) {
    const action = interaction.options.getString('action');
    const channelId = interaction.channel.id;
    
    await interaction.deferReply();
    
    if (action === 'setup') {
      if (!interaction.member.permissions.has('ManageChannels')) {
        return interaction.editReply('❌ Bạn cần quyền Quản lý Kênh (Manage Channels) để cài đặt sảnh Ma Sói!');
      }
      try {
        const category = await interaction.guild.channels.create({
          name: 'Ma sói',
          type: 4
        });
        const textChannel = await interaction.guild.channels.create({
          name: 'chat-ma-soi',
          type: 0,
          parent: category.id,
          topic: 'Nơi tổ chức các ván Ma Sói rùng rợn! Dùng lệnh /masoi create để bắt đầu.'
        });
        const voiceChannel = await interaction.guild.channels.create({
          name: '🎙️ Thảo luận Ma Sói',
          type: 2,
          parent: category.id
        });
        return interaction.editReply(`✅ Đã thiết lập xong khu vực Ma Sói tại <#${textChannel.id}>!`);
      } catch (err) {
        console.error(err);
        return interaction.editReply('❌ Không thể tạo kênh. Hãy kiểm tra xem Bot có quyền Manage Channels không!');
      }
    }
    
    if (action === 'create') {
      if (activeGames.has(channelId)) return interaction.editReply('❌ Kênh này đang có một ván Ma Sói rồi!');
      const game = new WerewolfGame(client, interaction.channel, interaction.user);
      game.addPlayer(interaction.user);
      activeGames.set(channelId, game);
      const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
      const embed = new EmbedBuilder()
        .setTitle('🐺 SẢNH MA SÓI ĐÃ ĐƯỢC TẠO!')
        .setDescription(`Người tạo: <@${interaction.user.id}>\n\nMọi người ấn nút **Tham gia** bên dưới để vào sảnh (Tối thiểu 4 người).\nKhi đủ người, chủ sảnh ấn nút **Bắt đầu**.`)
        .setColor('#2F3136')
        .setImage('https://klipy.com/gifs/bangchan-bang-chan-3')
        .setFooter({ text: `Số người hiện tại: 1` });
        
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('masoi_join').setLabel('Tham gia').setStyle(ButtonStyle.Success).setEmoji('📥'),
        new ButtonBuilder().setCustomId('masoi_leave').setLabel('Rời sảnh').setStyle(ButtonStyle.Danger).setEmoji('📤'),
        new ButtonBuilder().setCustomId('masoi_start').setLabel('Bắt đầu').setStyle(ButtonStyle.Primary).setEmoji('▶️')
      );
      
      return interaction.editReply({ content: '', embeds: [embed], components: [row] });
    }
    
    if (action === 'join') {
      const game = activeGames.get(channelId);
      if (!game) return interaction.editReply('❌ Không có sảnh nào ở kênh này. Dùng `/masoi action:create` để tạo!');
      const success = game.addPlayer(interaction.user);
      if (success) {
        return interaction.editReply(`✅ <@${interaction.user.id}> đã tham gia sảnh! (Số người hiện tại: ${game.players.size})`);
      } else {
        return interaction.editReply('❌ Tham gia thất bại (Có thể bạn đã tham gia hoặc game đã bắt đầu).');
      }
    }
    
    if (action === 'start') {
      const game = activeGames.get(channelId);
      if (!game) return interaction.editReply('❌ Không có sảnh nào!');
      if (game.host.id !== interaction.user.id) return interaction.editReply('❌ Chỉ chủ sảnh mới có quyền bắt đầu!');
      if (game.players.size < 4) return interaction.editReply('❌ Cần tối thiểu 4 người chơi!');
      await interaction.editReply('🔄 Đang khởi động game...');
      await game.start();
      return;
    }
    
    if (action === 'leave') {
      const game = activeGames.get(channelId);
      if (!game) return interaction.editReply('❌ Không có sảnh nào để rời.');
      const res = game.removePlayer(interaction.user.id);
      if (res === 'HOST') return interaction.editReply('❌ Chủ sảnh không thể rời đi. Vui lòng hủy sảnh thay vì rời.');
      if (res === true) return interaction.editReply(`👋 <@${interaction.user.id}> đã rời sảnh.`);
      return interaction.editReply('❌ Không thể rời (Game đã bắt đầu hoặc bạn chưa tham gia).');
    }

    if (action === 'cancel') {
      const game = activeGames.get(channelId);
      if (!game) return interaction.editReply('❌ Không có sảnh nào để hủy.');
      if (game.host.id !== interaction.user.id && !interaction.member.permissions.has('Administrator')) return interaction.editReply('❌ Bạn không có quyền hủy!');
      activeGames.delete(channelId);
      return interaction.editReply('🛑 Sảnh Ma Sói đã bị hủy!');
    }
  }
};
