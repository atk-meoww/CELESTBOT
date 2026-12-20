'use strict';
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const data = require('../../../../config/rankPrices.json');

module.exports = {
  name: 'rank',
  description: 'rank.rank_147',
  category: 'Utility',
  data: new SlashCommandBuilder().setName('rank').setDescription('Xem bảng giá Rank & Donate CelestSMP'),
  
  async execute(interactionOrMessage, args, client) {
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    
    const rankEmojis = ['💎', '💠', '🌟', '✨', '🔥', '⚡', '👑'];
    
    const ranks = data.ranks.map((r, index) => {
      const icon = rankEmojis[index] || '🔰';
      return `${icon} **[ ${r.name} ]** ─── \`${r.price}\``;
    }).join('\n\n');

    const keys = data.keys.map(k => {
      return `${k.emoji} **${k.name}** ─ \`${k.price}\``;
    }).join('\n');

    const perks = data.perks.map(p => {
      return `${p.emoji} **${p.name}** ─ \`${p.price}\``;
    }).join('\n');

    const botAvatar = client.user.displayAvatarURL();
    const guildIcon = interactionOrMessage.guild ? interactionOrMessage.guild.iconURL({ dynamic: true, size: 512 }) : botAvatar;

    const serverName = interactionOrMessage.guild ? interactionOrMessage.guild.name.toUpperCase() : 'SERVER';
    const rawServerName = interactionOrMessage.guild ? interactionOrMessage.guild.name : 'Server';

    const embed = new EmbedBuilder()
      .setColor('#00FFFF')
      .setAuthor({ name: `${serverName} — HỆ THỐNG VIP`, iconURL: guildIcon })
      .setImage('https://cdn.discordapp.com/attachments/1288656858281676833/1532710001859367064/4c180bf4-0b5f-4c80-9be0-ca09a273cb75.jpg?ex=6a6dd6ec&is=6a6c856c&hm=68a7c93224c37dd66ad441cbda89f3454002cd613033df129ec6b4bfa3fde050&')
      .addFields(
        { name: '👑 BẢNG GIÁ HẠNG (RANKS)', value: ranks + '\n\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬', inline: false },
        { name: '🗝️ GÓI CHÌA KHÓA (KEYS)', value: `>>> ${keys}`, inline: true },
        { name: '🎁 ĐẶC QUYỀN LẺ (PERKS)', value: `>>> ${perks}`, inline: true }
      )
      .setFooter({ 
        text: `${rawServerName} Auto-System • Bản quyền thuộc về Aqua Studio & Khánh Linh`, 
        iconURL: botAvatar 
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('btn_donate_info_slash')
        .setLabel('Hướng dẫn Nạp Thẻ')
        .setEmoji('💳')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setLabel('Nạp qua Website')
        .setEmoji('🌐')
        .setURL('https://stelamc.xyz')
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel('Hỗ trợ (Ticket)')
        .setEmoji('🎫')
        .setURL('https://discord.com/channels/1502912907862605864')
        .setStyle(ButtonStyle.Link)
    );

    let msg;
    if (isSlash) {
      msg = await interactionOrMessage.reply({ 
        embeds: [embed],
        components: [row],
        fetchReply: true
      });
    } else {
      msg = await interactionOrMessage.reply({ 
        embeds: [embed],
        components: [row]
      });
    }
    
    const filter = i => i.customId === 'btn_donate_info_slash' && i.user.id === (isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id);
    const collector = msg.createMessageComponentCollector({ filter, time: 60000 });
    
    collector.on('collect', async i => {
      await i.reply({ 
        content: '**💳 HƯỚNG DẪN NẠP THẺ:**\n1. Bạn có thể nạp thẻ cào bằng lệnh `/napthe` hoặc `!napthe`.\n2. Nạp qua thẻ ngân hàng/MOMO bằng lệnh `/napbank` hoặc `!napbank`.\n3. Nếu có lỗi, vui lòng mở Ticket để Admin hỗ trợ ngay lập tức!',
        ephemeral: true 
      });
    });
  }
};