const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  name: 'speed',
  enabled: true,
  description: 'Meme iShowSpeed Ronaldo',
  category: 'Meme',
  usage: '/speed hoặc !speed',
  prefixSupport: true,
  data: new SlashCommandBuilder()
    .setName('speed')
    .setDescription('Copypasta Meme iShowSpeed Ronaldo'),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const isSlash = typeof interactionOrMessage.isCommand === 'function' && interactionOrMessage.isCommand();
    const text = 'Ai 👀 là cầu thủ bóng đá ⚽ xuất sắc nhất mọi thời đại? 🤩\nSpeed đứng dậy.😡😡 \nCristiano Ronaldo 🇵🇹\nSpeed ngồi xuống.😁🪑 \nRonaldooo 🇵🇹\nRonaldo 🇵🇹\nMì Ý 🍝\nQuả chanh rơi. 🍋↩️\nChỉ dành cho... bạn thôi! ✊🏿😘\nNếm thử. ↪️🤖 \nBrô! Ngon quá br ô!\nGiả vờ phản ứng. 🤯\nThật á? 😀\nKhông thích. ❌\nLo lắng. 😬\n"Tôi yêu ❤️chương trình này 🎥 nhưng cuối cùng thì tất cả vẫn là về đồ ăn 🍕, là về đồ ăn 🍜."\nĐược rồi ✅\n3... 2... 1... bật mí nào!5️⃣\nOuhh...\nBị loại. ❌\nĐập vỡ cái đĩa. 💥💥';
    
    if (isSlash) {
      await interactionOrMessage.reply({ content: text });
    } else {
      await interactionOrMessage.channel.send({ content: text });
    }
  }
};
