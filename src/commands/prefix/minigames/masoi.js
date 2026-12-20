'use strict';
const { EmbedBuilder } = require('discord.js');
const { activeGames, WerewolfGame } = require('../../../utils/masoiEngine');

module.exports = {
  name: 'masoi',
  aliases: ['werewolf', 'ms'],
  description: '!masoi <setup|create|join|start|cancel|leave>',
  category: 'Minigames',
  cooldown: 3,

  async execute(message, args, client) {
    const action = args[0]?.toLowerCase();
    const channelId = message.channel.id;
    
    if (action === 'setup') {
      if (!message.member.permissions.has('ManageChannels')) {
        return message.reply('❌ Bạn cần quyền Quản lý Kênh (Manage Channels) để cài đặt sảnh Ma Sói!');
      }
      try {
        const category = await message.guild.channels.create({
          name: 'Ma sói',
          type: 4
        });
        const textChannel = await message.guild.channels.create({
          name: 'chat-ma-soi',
          type: 0,
          parent: category.id,
          topic: 'Nơi tổ chức các ván Ma Sói rùng rợn! Dùng lệnh !masoi create để bắt đầu.'
        });
        const voiceChannel = await message.guild.channels.create({
          name: '🎙️ Thảo luận Ma Sói',
          type: 2,
          parent: category.id
        });
        return message.reply(`✅ Đã thiết lập xong khu vực Ma Sói tại <#${textChannel.id}>!`);
      } catch (err) {
        console.error(err);
        return message.reply('❌ Không thể tạo kênh. Hãy kiểm tra xem Bot có quyền Manage Channels không!');
      }
    }
    
    if (action === 'create') {
      if (activeGames.has(channelId)) return message.reply('❌ Kênh này đang có một ván Ma Sói rồi!');
      const game = new WerewolfGame(client, message.channel, message.author);
      game.addPlayer(message.author);
      activeGames.set(channelId, game);
      const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
      const embed = new EmbedBuilder()
        .setTitle('🐺 SẢNH MA SÓI ĐÃ ĐƯỢC TẠO!')
        .setDescription(`Người tạo: <@${message.author.id}>\n\nMọi người ấn nút **Tham gia** bên dưới để vào sảnh (Tối thiểu 4 người).\nKhi đủ người, chủ sảnh ấn nút **Bắt đầu**.`)
        .setColor('#2F3136')
        .setImage('https://klipy.com/gifs/bangchan-bang-chan-3')
        .setFooter({ text: `Số người hiện tại: 1` });
        
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('masoi_join').setLabel('Tham gia').setStyle(ButtonStyle.Success).setEmoji('📥'),
        new ButtonBuilder().setCustomId('masoi_leave').setLabel('Rời sảnh').setStyle(ButtonStyle.Danger).setEmoji('📤'),
        new ButtonBuilder().setCustomId('masoi_start').setLabel('Bắt đầu').setStyle(ButtonStyle.Primary).setEmoji('▶️')
      );
      
      return message.reply({ content: '', embeds: [embed], components: [row] });
    }
    
    if (action === 'join') {
      const game = activeGames.get(channelId);
      if (!game) return message.reply('❌ Không có sảnh nào ở kênh này. Dùng `!masoi create` để tạo!');
      const success = game.addPlayer(message.author);
      if (success) {
        return message.reply(`✅ <@${message.author.id}> đã tham gia sảnh! (Số người hiện tại: ${game.players.size})`);
      } else {
        return message.reply('❌ Tham gia thất bại (Có thể bạn đã tham gia hoặc game đã bắt đầu).');
      }
    }
    
    if (action === 'start') {
      const game = activeGames.get(channelId);
      if (!game) return message.reply('❌ Không có sảnh nào!');
      if (game.host.id !== message.author.id) return message.reply('❌ Chỉ chủ sảnh mới có quyền bắt đầu!');
      if (game.players.size < 4) return message.reply('❌ Cần tối thiểu 4 người chơi!');
      await game.start();
      return;
    }
    
    if (action === 'leave') {
      const game = activeGames.get(channelId);
      if (!game) return;
      const res = game.removePlayer(message.author.id);
      if (res === 'HOST') return message.reply('❌ Chủ sảnh không thể rời đi. Vui lòng hủy sảnh thay vì rời.');
      if (res === true) return message.reply(`👋 <@${message.author.id}> đã rời sảnh.`);
    }

    if (action === 'cancel') {
      const game = activeGames.get(channelId);
      if (!game) return;
      if (game.host.id !== message.author.id && !message.member.permissions.has('Administrator')) return message.reply('❌ Bạn không có quyền hủy!');
      activeGames.delete(channelId);
      return message.reply('🛑 Sảnh Ma Sói đã bị hủy!');
    }

    return message.reply('🐺 **HƯỚNG DẪN MA SÓI:**\n- `!masoi setup`: Tạo Khu Vực Chơi (Category + Text + Voice)\n- `!masoi create`: Tạo sảnh\n- `!masoi join`: Tham gia\n- `!masoi start`: Bắt đầu (Chỉ chủ sảnh)\n- `!masoi leave`: Rời sảnh (Khi chưa bắt đầu)\n- `!masoi cancel`: Hủy sảnh\n\n*Lưu ý: Bỏ phiếu (Vote) và Bầu Trưởng Làng sẽ được thực hiện trực tiếp bằng Menu nút bấm trên kênh (không cần dùng lệnh vote nữa).*');
  }
};
