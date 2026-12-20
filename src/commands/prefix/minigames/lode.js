'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'lode',
  aliases: ['ld', 'lo'],
  description: '!lode [số 00-99] [tiền cược] — Đánh lô đề (1 ăn 70). (Gõ !lode để điền phiếu)',
  category: 'Minigames',
  cooldown: 5,

  async execute(message, args) {
    const playGame = async (num, bet, respondFunc) => {
      if (isNaN(num) || num < 0 || num > 99) return respondFunc('❌ Số đánh phải từ 00 đến 99!');
      if (isNaN(bet) || bet <= 0) return respondFunc('❌ Số tiền cược không hợp lệ!');

      const [doc] = await Economy.findOrCreate({ where: { userId: message.author.id, guildId: message.guild.id }, defaults: { balance: 0, bank: 0 } });
      if (doc.balance < bet) return respondFunc('❌ Bạn không có đủ tiền trong ví!');

      const result = Math.floor(Math.random() * 100);
      const isWin = result === num;
      
      let winAmount = isWin ? bet * 70 : 0;
      doc.balance += isWin ? winAmount : -bet;
      await doc.save();

      const embed = new EmbedBuilder()
        .setTitle('🎰 KẾT QUẢ XỔ SỐ KIẾN THIẾT')
        .setColor(isWin ? '#00FF00' : '#FF0000')
        .setDescription(`Giải đặc biệt hôm nay về lô: **${result.toString().padStart(2, '0')}**`)
        .addFields(
          { name: 'Bạn đánh', value: `**${num.toString().padStart(2, '0')}**`, inline: true },
          { name: 'Kết quả', value: isWin ? `🎉 TRÚNG ĐỀ! (+${winAmount} 🪙)` : `💀 XỊT LÔ (-${bet} 🪙)`, inline: true },
          { name: 'Số dư hiện tại', value: `**${doc.balance}** 🪙`, inline: false }
        )
        .setTimestamp();
        
      return respondFunc({ embeds: [embed] });
    };

    if (args.length >= 2) {
      const num = parseInt(args[0]);
      const bet = parseInt(args[1]);
      return playGame(num, bet, (opts) => message.reply(opts));
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('lode_btn').setLabel('📝 Điền Phiếu Lô Đề').setStyle(ButtonStyle.Success)
    );
    
    const msg = await message.reply({ content: '🎰 **ĐÁNH LÔ ĐỀ MỞ BÁT (1 ăn 70)**\nNhấn nút bên dưới để điền phiếu cược:', components: [row] });
    const filter = i => i.customId === 'lode_btn' && i.user.id === message.author.id;
    
    try {
      const interaction = await msg.awaitMessageComponent({ filter, time: 30000 });
      
      const modal = new ModalBuilder()
        .setCustomId('lode_modal')
        .setTitle('Ghi Phiếu Lô Đề');
        
      const numInput = new TextInputBuilder()
        .setCustomId('lode_num')
        .setLabel('Nhập số (00 - 99)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(2);
        
      const betInput = new TextInputBuilder()
        .setCustomId('lode_bet')
        .setLabel('Nhập số tiền muốn cược')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);
        
      modal.addComponents(
        new ActionRowBuilder().addComponents(numInput),
        new ActionRowBuilder().addComponents(betInput)
      );
      
      await interaction.showModal(modal);
      
      const modalSubmit = await interaction.awaitModalSubmit({ filter: i => i.customId === 'lode_modal' && i.user.id === message.author.id, time: 30000 });
      const num = parseInt(modalSubmit.fields.getTextInputValue('lode_num'));
      const bet = parseInt(modalSubmit.fields.getTextInputValue('lode_bet'));
      
      await msg.edit({ content: `🎰 **ĐÁNH LÔ ĐỀ MỞ BÁT**\nĐang dò kết quả...`, components: [] });
      
      await playGame(num, bet, (opts) => {
        if (typeof opts === 'string') return modalSubmit.reply({ content: opts, ephemeral: true });
        return modalSubmit.reply(opts);
      });

    } catch (e) {
      msg.edit({ content: '⏳ Hết thời gian ghi phiếu!', components: [] }).catch(() => {});
    }
  }
};