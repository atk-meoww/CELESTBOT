'use strict';

const i18n = require('../../../utils/i18n');
const lang = 'vi';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Economy = require('../../../models/Economy');
const {
  executeConsoleCommand
} = require('../../../utils/stelaApi');
const SHOP_ITEMS = {
  'STELA': {
    price: 50000,
    label: 'Rank STELA',
    cmd: 'lp user {ign} parent set stela'
  },
  'STELA+': {
    price: 70000,
    label: 'Rank STELA+',
    cmd: 'lp user {ign} parent set superstela+'
  },
  'STELA++': {
    price: 120000,
    label: 'Rank STELA++',
    cmd: 'lp user {ign} parent set kingstela++'
  },
  'SUPERSTELA+': {
    price: 150000,
    label: 'Rank SUPERSTELA+',
    cmd: 'lp user {ign} parent set superstela+'
  },
  'SUPERSTELA++': {
    price: 200000,
    label: 'Rank SUPERSTELA++',
    cmd: 'lp user {ign} parent set superstela++'
  },
  'KINGSTELA++': {
    price: 250000,
    label: 'Rank KINGSTELA++',
    cmd: 'lp user {ign} parent set kingstela++'
  },
  'CUSTOM': {
    price: 500000,
    label: 'CUSTOM RANK',
    cmd: null
  },
  'KEY_AMETHYST': {
    price: 20000,
    label: 'Key Amethyst',
    cmd: 'crate give amethyst 1 {ign}'
  },
  'KEY_GOLD': {
    price: 10000,
    label: 'Key Gold',
    cmd: 'crate give gold 1 {ign}'
  },
  'KEY_PRIME': {
    price: 10000,
    label: 'Key Prime',
    cmd: 'crate give prime 1 {ign}'
  },
  'KEY_CRIMSON': {
    price: 20000,
    label: 'Key Crimson',
    cmd: 'crate give crimson 1 {ign}'
  },
  'KEY_VKHT': {
    price: 20000,
    label: 'Key VKHT',
    cmd: 'crate give vkht 1 {ign}'
  },
  'FLY': {
    price: 100000,
    label: i18n.get(lang, "buy.buy_1833"),
    cmd: 'lp user {ign} permission set essentials.fly true'
  },
  'KIT_CUSTOM': {
    price: 300000,
    label: 'KIT CUSTOM',
    cmd: null
  }
};
module.exports = {
  name: 'buy',
  description: 'buy.buy_1834',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('shop-buy').setDescription('Mua các gói dịch vụ bằng coin').addStringOption(o => o.setName('item').setDescription('Chọn món đồ').setRequired(true).addChoices({
    name: '👑 Rank STELA (50k coin)',
    value: 'STELA'
  }, {
    name: '👑 Rank STELA+ (70k coin)',
    value: 'STELA+'
  }, {
    name: '👑 Rank STELA++ (120k coin)',
    value: 'STELA++'
  }, {
    name: '👑 Rank SUPERSTELA+ (150k coin)',
    value: 'SUPERSTELA+'
  }, {
    name: '👑 Rank SUPERSTELA++ (200k coin)',
    value: 'SUPERSTELA++'
  }, {
    name: '👑 Rank KINGSTELA++ (250k coin)',
    value: 'KINGSTELA++'
  }, {
    name: '🎨 CUSTOM RANK (500k coin)',
    value: 'CUSTOM'
  }, {
    name: '⚔️ KIT CUSTOM (300k coin)',
    value: 'KIT_CUSTOM'
  }, {
    name: 'buy.buy_1837',
    value: 'FLY'
  }, {
    name: '🗝️ Key Amethyst (20k coin)',
    value: 'KEY_AMETHYST'
  }, {
    name: '🗝️ Key Crimson (20k coin)',
    value: 'KEY_CRIMSON'
  }, {
    name: '🗝️ Key VKHT (20k coin)',
    value: 'KEY_VKHT'
  }, {
    name: '🗝️ Key Gold (10k coin)',
    value: 'KEY_GOLD'
  }, {
    name: '🗝️ Key Prime (10k coin)',
    value: 'KEY_PRIME'
  })).addStringOption(o => o.setName('ign').setDescription('Nhập tên nhân vật trong game').setRequired(true)).addStringOption(o => o.setName('yeucau').setDescription('Mô tả (Chỉ bắt buộc khi mua hàng CUSTOM)').setRequired(false)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    await interaction.deferReply({
      flags: 64
    });
    const itemKey = interaction.options.getString('item').toUpperCase();
    const ign = interaction.options.getString('ign');
    const requestText = interaction.options.getString('yeucau') || i18n.get(lang, "buy.buy_1840");
    const item = SHOP_ITEMS[itemKey];
    const user = interaction.user;
    if ((itemKey === 'CUSTOM' || itemKey === 'KIT_CUSTOM') && requestText === i18n.get(lang, "buy.buy_1841")) {
      const errEmbed = new EmbedBuilder().setColor(0xFF3333).setTitle(i18n.get(lang, "buy.buy_1842")).setDescription(i18n.get(lang, "buy.buy_1843"));
      return interaction.editReply({
        embeds: [errEmbed]
      });
    }
    const [data] = await Economy.findOrCreate({
      where: {
        userId: user.id,
        guildId: interaction.guildId || 'global'
      },
      defaults: {
        balance: 0,
        bank: 0
      }
    });
    if (data.balance < item.price) {
      const errEmbed = new EmbedBuilder().setColor(0xFF3333).setTitle(i18n.get(lang, "buy.buy_1844")).setDescription(i18n.get(lang, "buy.buy_1845", {
        param0: (item.price - data.balance).toLocaleString()
      }));
      return interaction.editReply({
        embeds: [errEmbed]
      });
    }
    data.balance = Number(data.balance) - item.price;
    await data.save();
    let statusText = i18n.get(lang, "buy.buy_1846");
    if (item.cmd) {
      const finalCmd = item.cmd.replace('{ign}', ign);
      const res = await executeConsoleCommand(finalCmd);
      statusText = res.success ? i18n.get(lang, "buy.buy_1847") : i18n.get(lang, "buy.buy_1848", {
        param0: res.error
      });
    }
    const resEmbed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "buy.buy_1849")).setDescription(i18n.get(lang, "buy.buy_1850", {
      param0: item.label,
      param1: ign,
      param2: statusText
    })).setFooter({
      text: i18n.get(lang, "buy.buy_1851")
    }).setTimestamp();
    await interaction.editReply({
      embeds: [resEmbed]
    });
    if (process.env.LOG_CHANNEL_ID) {
      const logChan = client.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChan) logChan.send({
        content: i18n.get(lang, "buy.buy_1852", {
          param0: user.id
        }),
        embeds: [resEmbed]
      });
    }
  }
};