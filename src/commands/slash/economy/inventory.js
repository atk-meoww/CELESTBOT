const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'inventory',
  enabled: true,
  description: 'inventory.inventory_963',
  category: 'Economy',
  usage: '!inventory',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('inventory').setDescription('Xem túi đồ của bạn').setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    try {
      const guildId = interactionOrMessage.guild.id;
      const [userEco] = await Economy.findOrCreate({
        where: {
          userId: author.id,
          guildId
        }
      });
      const shopPath = path.join(process.cwd(), 'config', 'shopItems.json');
      let shopItems = [];
      try {
        shopItems = JSON.parse(fs.readFileSync(shopPath, 'utf8'));
      } catch (e) {}
      const inv = userEco.inventory;
      if (!inv || inv.length === 0) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "inventory.inventory_965")).setDescription(i18n.get(lang, "inventory.inventory_966")).setFooter({
          text: i18n.get(lang, "inventory.inventory_967")
        })]
      });
      let display = {};
      inv.forEach(id => {
        display[id] = (display[id] || 0) + 1;
      });
      const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "inventory.inventory_968")).setFooter({
        text: i18n.get(lang, "inventory.inventory_969")
      });
      for (const [id, count] of Object.entries(display)) {
        const itemInfo = shopItems.find(i => i.id === id);
        const name = itemInfo ? itemInfo.name : id;
        embed.addFields({
          name: `${name} x${count}`,
          value: `ID: \`${id}\``,
          inline: true
        });
      }
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const msg = {
        content: i18n.get(lang, "inventory.inventory_970"),
        flags: 64
      };
      if (interactionOrMessage.deferred || interactionOrMessage.replied) return interactionOrMessage.editReply(msg).catch(() => null);
      return interactionOrMessage.reply(msg).catch(() => null);
    }
  }
};