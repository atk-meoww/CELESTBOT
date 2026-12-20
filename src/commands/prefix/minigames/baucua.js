'use strict';
const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

const faces = ['bầu', 'cua', 'tôm', 'cá', 'gà', 'nai'];
const emojis = { 'bầu': '🎃', 'cua': '🦀', 'tôm': '🦐', 'cá': '🐟', 'gà': '🐓', 'nai': '🦌' };

module.exports = {
  name: 'baucua',
  aliases: ['bc'],
  description: '!baucua [con vật] [số tiền] — Chơi bầu cua. (Gõ !baucua để mở Menu)',
  category: 'Minigames',
  cooldown: 5,

  async execute(message, args) {
    const playGame = async (choice, bet, respondFunc) => {
      if (!faces.includes(choice)) return respondFunc('❌ Chọn sai! Các cửa: bầu, cua, tôm, cá, gà, nai.');
      if (isNaN(bet) || bet <= 0) return respondFunc('❌ Số tiền cược không hợp lệ!');

      const [doc] = await Economy.findOrCreate({ where: { userId: message.author.id, guildId: message.guild.id }, defaults: { balance: 0, bank: 0 } });
      if (doc.balance < bet) return respondFunc('❌ Bạn không có đủ tiền trong ví!');

      const r1 = faces[Math.floor(Math.random() * 6)];
      const r2 = faces[Math.floor(Math.random() * 6)];
      const r3 = faces[Math.floor(Math.random() * 6)];
      const results = [r1, r2, r3];
      
      let matches = results.filter(r => r === choice).length;
      let winAmount = matches * bet;
      
      doc.balance += (matches > 0) ? winAmount : -bet;
      await doc.save();

      const embed = new EmbedBuilder()
        .setTitle('🎲 LẮC BẦU CUA')
        .setColor(matches > 0 ? '#00FF00' : '#FF0000')
        .setDescription(`Kết quả: ${emojis[r1]} ${r1.toUpperCase()} - ${emojis[r2]} ${r2.toUpperCase()} - ${emojis[r3]} ${r3.toUpperCase()}`)
        .addFields(
          { name: 'Bạn cược', value: `${emojis[choice]} ${choice.toUpperCase()}`, inline: true },
          { name: 'Kết quả', value: matches > 0 ? `🎉 TRÚNG ${matches} NHÁY (+${winAmount} 🪙)` : `💀 TRƯỢT (-${bet} 🪙)`, inline: true },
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
      new StringSelectMenuBuilder()
        .setCustomId('baucua_select')
        .setPlaceholder('Chọn linh vật muốn cược')
        .addOptions(
          { label: 'Bầu', value: 'bầu', emoji: '🎃' },
          { label: 'Cua', value: 'cua', emoji: '🦀' },
          { label: 'Tôm', value: 'tôm', emoji: '🦐' },
          { label: 'Cá', value: 'cá', emoji: '🐟' },
          { label: 'Gà', value: 'gà', emoji: '🐓' },
          { label: 'Nai', value: 'nai', emoji: '🦌' }
        )
    );
    
    const msg = await message.reply({ content: '🎲 **CHƠI BẦU CUA**\nHãy chọn 1 linh vật bên dưới:', components: [row] });
    const filter = i => i.customId === 'baucua_select' && i.user.id === message.author.id;
    
    try {
      const interaction = await msg.awaitMessageComponent({ filter, time: 30000 });
      const choice = interaction.values[0];
      
      const modal = new ModalBuilder()
        .setCustomId('baucua_bet_modal')
        .setTitle(`Cược vào ${choice.toUpperCase()}`);
        
      const betInput = new TextInputBuilder()
        .setCustomId('bet_amount')
        .setLabel('Nhập số tiền muốn cược')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);
        
      const modalRow = new ActionRowBuilder().addComponents(betInput);
      modal.addComponents(modalRow);
      
      await interaction.showModal(modal);
      
      const modalSubmit = await interaction.awaitModalSubmit({ filter: i => i.customId === 'baucua_bet_modal' && i.user.id === message.author.id, time: 30000 });
      const bet = parseInt(modalSubmit.fields.getTextInputValue('bet_amount'));
      
      await msg.edit({ content: `🎲 **CHƠI BẦU CUA**\nĐang lắc...`, components: [] });
      
      await playGame(choice, bet, (opts) => {
        if (typeof opts === 'string') return modalSubmit.reply({ content: opts, ephemeral: true });
        return modalSubmit.reply(opts);
      });

    } catch (e) {
      msg.edit({ content: '⏳ Hết thời gian chờ cược Bầu Cua!', components: [] }).catch(() => {});
    }
  }
};