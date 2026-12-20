const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'shop',
  enabled: true,
  description: 'shop.shop_1003',
  category: 'Economy',
  usage: '!shop',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('shop').setDescription('Xem cửa hàng').setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    try {
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let items = [];
      try {
        items = JSON.parse(fs.readFileSync(shopPath, 'utf8'));
      } catch (e) {
        return interactionOrMessage.reply(i18n.get(lang, "shop.shop_1005"));
      }
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "shop.shop_1006")).setFooter({
        text: i18n.get(lang, "shop.shop_1007")
      });
      if (items.length === 0) embed.setDescription(i18n.get(lang, "shop.shop_1008"));else {
        items.forEach(item => {
          embed.addFields({
            name: `${item.name} - ${item.price} 🪙`,
            value: `ID: \`${item.id}\`\n${item.description}`
          });
        });
      }
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "shop.shop_1009"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};