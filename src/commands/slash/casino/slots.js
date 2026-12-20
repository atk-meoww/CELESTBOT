const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const {
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'slots',
  enabled: true,
  description: 'slots.slots_724',
  category: 'Casino',
  aliases: ['slot', 'quayxeng'],
  usage: 'slots.slots_725',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('slots').setDescription('Chơi quay xèng (Slots)').addIntegerOption(o => o.setName('amount').setDescription('Số tiền cược').setRequired(true).setMinValue(1)).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const cfg = loadConfig();
    const guildId = interactionOrMessage.guild.id;
    let amount = 0;
    if (isSlash) {
      amount = interactionOrMessage.options.getInteger('amount');
    } else {
      amount = parseInt(args[0]);
    }
    if (isNaN(amount) || amount <= 0) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "slots.slots_728"))]
      });
    }
    const userEco = await Economy.findOne({
      where: {
        userId: author.id,
        guildId
      }
    });
    if (!userEco || userEco.balance < amount) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "slots.slots_729"))]
      });
    }
    await userEco.decrement('balance', {
      by: amount
    });
    const fruits = ['🍎', '🍒', '🍇', '🔔', '💎', '🎰'];
    const r1 = fruits[Math.floor(Math.random() * fruits.length)];
    const r2 = fruits[Math.floor(Math.random() * fruits.length)];
    const r3 = fruits[Math.floor(Math.random() * fruits.length)];
    let winAmount = 0;
    let title = '';
    let color = cfg.colors?.error || 0xFF4757;
    if (r1 === r2 && r2 === r3) {
      winAmount = amount * 5;
      if (r1 === '💎') winAmount = amount * 10;
      title = i18n.get(lang, "slots.slots_730");
      color = cfg.colors?.gold || 0xFFD700;
    } else if (r1 === r2 || r2 === r3 || r1 === r3) {
      winAmount = amount * 2;
      title = i18n.get(lang, "slots.slots_731");
      color = cfg.colors?.success || 0x00D26A;
    } else {
      title = i18n.get(lang, "slots.slots_732");
    }
    let description = `**[  ${r1} | ${r2} | ${r3}  ]**\n\n`;
    if (winAmount > 0) {
      await userEco.increment('balance', {
        by: winAmount
      });
      description += i18n.get(lang, "slots.slots_733", {
        param0: winAmount
      });
    } else {
      description += i18n.get(lang, "slots.slots_734", {
        param0: amount
      });
    }
    const embed = new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setFooter({
      text: cfg.footer || i18n.get(lang, "slots.slots_735")
    }).setTimestamp();
    await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};