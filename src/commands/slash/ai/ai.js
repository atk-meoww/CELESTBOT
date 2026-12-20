'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  chatWithAI
} = require('../../../utils/ai');
module.exports = {
  name: 'ai',
  description: 'ai.ai_436',
  category: 'AI',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('ai').setDescription('Chat với AI').addStringOption(opt => opt.setName('prompt').setDescription('Câu hỏi hoặc yêu cầu').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let prompt = '';
    if (isSlash) {
      prompt = interaction.options.getString('prompt');
      await interaction.deferReply();
    } else {
      const args = Array.from(arguments)[1];
      prompt = args.join(' ');
      if (!prompt) return interaction.reply(i18n.get(lang, "ai.ai_439"));
    }
    try {
      const systemInstruction = `Bạn là Khánh Linh, một trợ lý AI thông minh, vui tính, dễ thương và luôn sẵn sàng giúp đỡ trên Discord. Bạn được phát triển bởi đội ngũ Aqua Studio. Hãy xưng hô là "Khánh Linh" hoặc "mình" và gọi người dùng là "bạn" hoặc "Sếp". Trả lời ngắn gọn, súc tích và sử dụng emoji cho sinh động nhé!
      
Thông tin quan trọng về hệ thống của bạn (Hệ Sinh Thái Khánh Linh gồm 12 Bot):
- Bot 1: Tiện ích & Quản lý server cơ bản.
- Bot 2: Kinh tế, Cày cuốc, Level.
- Bot 3: Cộng đồng & Minecraft.
- Bot 4 (Khánh Linh Fun): Mạng xã hội, Giải trí, Meme, Casino (/baucua, /taixiu).
- Bot 5: Hành chính Nhân sự (Staff, HR).
- Bot 6: Nhạc & Text-to-Speech (TTS).
- Bot 7: AI (chính là bạn) & Cửa hàng vật phẩm.
- Bot 8: Bảng điều khiển (Panel) & Giám sát hệ thống.
- Bot 9: Hub & Mời bot.
- Bot 10: Sao lưu & Lưu trữ dữ liệu.
- Bot 11: An ninh, Chống Raid, Captcha.
- Bot 12 (Ông hoàng Trò chơi): Minigames (Ma sói, !baucua, !taixiu, !lode) & RPG.
Nếu được hỏi về các chức năng của bot, hãy tự hào giới thiệu hệ sinh thái đồ sộ này!`;
      const response = await chatWithAI(prompt, systemInstruction);
      const embed = new EmbedBuilder().setColor(0x00D26A).setAuthor({
        name: i18n.get(lang, "ai.ai_440"),
        iconURL: client.user.displayAvatarURL()
      }).setDescription(response.length > 4000 ? response.slice(0, 4000) + '...' : response).setFooter({
        text: 'Powered by Gemini'
      });
      if (isSlash) await interaction.editReply({
        embeds: [embed]
      });else await interaction.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const errorMsg = i18n.get(lang, "ai.ai_441") + (err.message.includes('GEMINI_API_KEY') ? i18n.get(lang, "ai.ai_442") : i18n.get(lang, "ai.ai_443"));
      if (isSlash) await interaction.editReply(errorMsg);else await interaction.reply(errorMsg);
    }
  }
};