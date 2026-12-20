'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
  name: 'taixiu',
  aliases: ['tx'],
  description: '!taixiu [tài/xỉu] [tiền cược] — Chơi tài xỉu. (Gõ !taixiu để mở Menu)',
  category: 'Minigames',
  cooldown: 5,

  async execute(message, args) {
    const playGame = async (choice, bet, respondFunc) => {
      if (!['tài', 'tai', 'xỉu', 'xiu'].includes(choice)) return respondFunc('❌ Chọn `tài` hoặc `xỉu`!');
      const isTai = choice === 'tài' || choice === 'tai';
      
      if (isNaN(bet) || bet <= 0) return respondFunc('❌ Số tiền cược không hợp lệ!');

      const [doc] = await Economy.findOrCreate({ where: { userId: message.author.id, guildId: message.guild.id }, defaults: { balance: 0, bank: 0 } });
      if (doc.balance < bet) return respondFunc('❌ Bạn không có đủ tiền trong ví!');

      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const d3 = Math.floor(Math.random() * 6) + 1;
      const total = d1 + d2 + d3;
      const resultIsTai = total >= 11;
      
      let win = false;
      if (isTai && resultIsTai) win = true;
      if (!isTai && !resultIsTai) win = true;

      doc.balance += win ? bet : -bet;
      await doc.save();

      const embed = new EmbedBuilder()
        .setTitle('🎲 LẮC TÀI XỈU')
        .setColor(win ? '#00FF00' : '#FF0000')
        .setDescription(`Kết quả: **${d1} - ${d2} - ${d3}** (Tổng: **${total}**)\n➡️ **${resultIsTai ? 'TÀI' : 'XỈU'}**`)
        .addFields(
          { name: 'Bạn cược', value: isTai ? 'TÀI' : 'XỈU', inline: true },
          { name: 'Kết quả', value: win ? `🎉 TRÚNG (+${bet} 🪙)` : `💀 TRƯỢT (-${bet} 🪙)`, inline: true },
          { name: 'Số dư hiện tại', value: `**${doc.balance}** 🪙`, inline: false }
        )
        .setTimestamp();
        
      return respondFunc({ embeds: [embed] });
    };

    if (args.length >= 2) {
      const choice = args[0].toLowerCase();
      const bet = parseInt(args[1]);
      return playGame(choice, bet, (opts) => message.reply(opts));
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('taixiu_tai').setLabel('TÀI (11-18)').setStyle(ButtonStyle.Danger).setEmoji('🔴'),
      new ButtonBuilder().setCustomId('taixiu_xiu').setLabel('XỈU (3-10)').setStyle(ButtonStyle.Secondary).setEmoji('⚫')
    );
    
    const msg = await message.reply({ content: '🎲 **CHƠI TÀI XỈU**\nHãy chọn cửa cược của bạn:', components: [row] });
    const filter = i => (i.customId === 'taixiu_tai' || i.customId === 'taixiu_xiu') && i.user.id === message.author.id;
    
    try {
      const interaction = await msg.awaitMessageComponent({ filter, time: 30000 });
      const choice = interaction.customId === 'taixiu_tai' ? 'tài' : 'xỉu';
      
      const modal = new ModalBuilder()
        .setCustomId('taixiu_bet_modal')
        .setTitle(`Cược vào ${choice.toUpperCase()}`);
        
      const betInput = new TextInputBuilder()
        .setCustomId('bet_amount')
        .setLabel('Nhập số tiền muốn cược')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);
        
      const modalRow = new ActionRowBuilder().addComponents(betInput);
      modal.addComponents(modalRow);
      
      await interaction.showModal(modal);
      
      const modalSubmit = await interaction.awaitModalSubmit({ filter: i => i.customId === 'taixiu_bet_modal' && i.user.id === message.author.id, time: 30000 });
      const bet = parseInt(modalSubmit.fields.getTextInputValue('bet_amount'));
      
      await msg.edit({ content: `🎲 **CHƠI TÀI XỈU**\nĐang lắc...`, components: [] });
      
      await playGame(choice, bet, (opts) => {
        if (typeof opts === 'string') return modalSubmit.reply({ content: opts, ephemeral: true });
        return modalSubmit.reply(opts);
      });

    } catch (e) {
      msg.edit({ content: '⏳ Hết thời gian chờ cược Tài Xỉu!', components: [] }).catch(() => {});
    }
  }
};