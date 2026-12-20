const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const {
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'coinflip',
  enabled: true,
  description: 'coinflip.coinflip_885',
  category: 'Gambling',
  aliases: ['cf'],
  usage: 'coinflip.coinflip_886',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Chơi tung đồng xu cá cược').addIntegerOption(o => o.setName('amount').setDescription('Số tiền cược').setRequired(true).setMinValue(1)).addStringOption(o => o.setName('choice').setDescription('Chọn Heads (Ngửa) hoặc Tails (Sấp)').setRequired(true).addChoices({
    name: 'coinflip.coinflip_890',
    value: 'heads'
  }, {
    name: 'coinflip.coinflip_891',
    value: 'tails'
  })).setDMPermission(false),
  cooldown: 3,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const cfg = loadConfig();
    const guildId = interactionOrMessage.guild.id;
    let amount = 0;
    let choice = '';
    if (isSlash) {
      amount = interactionOrMessage.options.getInteger('amount');
      choice = interactionOrMessage.options.getString('choice');
    } else {
      amount = parseInt(args[0]);
      choice = args[1] ? args[1].toLowerCase() : '';
    }
    if (isNaN(amount) || amount <= 0) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "coinflip.coinflip_892"))]
      });
    }
    if (!['heads', 'tails', 'h', 't'].includes(choice)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "coinflip.coinflip_893"))]
      });
    }
    if (choice === 'h') choice = 'heads';
    if (choice === 't') choice = 'tails';
    const userEco = await Economy.findOne({
      where: {
        userId: author.id,
        guildId
      }
    });
    if (!userEco || userEco.balance < amount) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "coinflip.coinflip_894"))]
      });
    }
    await userEco.decrement('balance', {
      by: amount
    });
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const isWin = result === choice;
    const emoji = result === 'heads' ? i18n.get(lang, "coinflip.coinflip_895") : i18n.get(lang, "coinflip.coinflip_896");
    if (isWin) {
      const winAmount = amount * 2;
      await userEco.increment('balance', {
        by: winAmount
      });
      const embed = new EmbedBuilder().setColor(cfg.colors?.success || 0x00D26A).setTitle(i18n.get(lang, "coinflip.coinflip_897")).setDescription(i18n.get(lang, "coinflip.coinflip_898", {
        param0: emoji,
        param1: winAmount
      })).setFooter({
        text: cfg.footer || i18n.get(lang, "coinflip.coinflip_899")
      });
      await interactionOrMessage.reply({
        embeds: [embed]
      });
    } else {
      const embed = new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setTitle(i18n.get(lang, "coinflip.coinflip_900")).setDescription(i18n.get(lang, "coinflip.coinflip_901", {
        param0: emoji,
        param1: amount
      })).setFooter({
        text: cfg.footer || i18n.get(lang, "coinflip.coinflip_902")
      });
      await interactionOrMessage.reply({
        embeds: [embed]
      });
    }
  }
};