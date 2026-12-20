'use strict';

const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../../models/GuildConfig');

module.exports = {
  name: 'addemoji',
  aliases: ['setpingemoji', 'addpingemoji'],
  description: 'Thiết lập Emoji khi người dùng Ping Bot',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('addemoji')
    .setDescription('Thiết lập Emoji thả cảm xúc khi có người Ping Bot')
    .addStringOption(option => 
      option.setName('emoji')
        .setDescription('Emoji muốn set (Ví dụ: 👍, ❤️, hoặc Custom Emoji). Nhập "off" để tắt.')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  
  async execute(interactionOrMessage, args, client) {
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    let emojiStr = '';

    if (isSlash) {
      emojiStr = interactionOrMessage.options.getString('emoji');
    } else {
      if (!args || args.length === 0) {
        return interactionOrMessage.reply('❌ Vui lòng nhập emoji! (VD: `!addemoji ❤️` hoặc `!addemoji off` để tắt)');
      }
      emojiStr = args[0];
    }

    try {
      const guildId = isSlash ? interactionOrMessage.guildId : interactionOrMessage.guild.id;
      const [gc] = await GuildConfig.findOrCreate({ where: { guildId } });

      if (emojiStr.toLowerCase() === 'off' || emojiStr.toLowerCase() === 'none') {
        gc.pingEmoji = null;
        await gc.save();
        const msg = '✅ Đã **tắt** tính năng thả Emoji khi có người Ping Bot!';
        return isSlash ? interactionOrMessage.reply({ content: msg }) : interactionOrMessage.reply({ content: msg });
      }

      gc.pingEmoji = emojiStr;
      await gc.save();

      const embed = new EmbedBuilder()
        .setColor('#00D26A')
        .setDescription(`✅ Đã thiết lập thành công Emoji phản hồi khi Ping Bot là: ${emojiStr}`)
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });
        
      if (isSlash) {
        await interactionOrMessage.reply({ embeds: [embed] });
      } else {
        await interactionOrMessage.reply({ embeds: [embed] });
      }
    } catch (e) {
      console.error(e);
      const err = '❌ Đã xảy ra lỗi khi lưu cấu hình emoji. Vui lòng thử lại sau!';
      if (isSlash) await interactionOrMessage.reply({ content: err, ephemeral: true });
      else await interactionOrMessage.reply({ content: err });
    }
  }
};
