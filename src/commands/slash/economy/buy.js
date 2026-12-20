const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'buy',
  enabled: true,
  description: 'buy.buy_874',
  category: 'Economy',
  usage: '!buy <item_id>',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('buy').setDescription('Mua vật phẩm từ cửa hàng').addStringOption(o => o.setName('item').setDescription('ID vật phẩm').setRequired(true)).setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      let itemId = isSlash ? interactionOrMessage.options.getString('item') : args[0];
      if (!itemId) return interactionOrMessage.reply({
        content: i18n.get(lang, "buy.buy_877"),
        flags: 64
      });
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let items = [];
      try {
        items = JSON.parse(fs.readFileSync(shopPath, 'utf8'));
      } catch (e) {
        return interactionOrMessage.reply(i18n.get(lang, "buy.buy_878"));
      }
      const item = items.find(i => i.id === itemId);
      if (!item) return interactionOrMessage.reply({
        content: i18n.get(lang, "buy.buy_879"),
        flags: 64
      });
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: author.id,
          guildId
        }
      });
      if (userEco.balance < item.price) return interactionOrMessage.reply({
        content: i18n.get(lang, "buy.buy_880"),
        flags: 64
      });
      userEco.balance -= item.price;
      userEco.inventory = [...(userEco.inventory || []), item.id];
      userEco.changed('inventory', true);
      await userEco.save();
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "buy.buy_881")).setDescription(i18n.get(lang, "buy.buy_882", {
        param0: item.name,
        param1: item.price
      })).setFooter({
        text: i18n.get(lang, "buy.buy_883")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "buy.buy_884"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};