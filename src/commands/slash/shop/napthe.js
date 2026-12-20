'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const fs = require('fs');
const path = require('path');
function genTransferCode() {
  return 'STELA_' + Math.random().toString(36).substring(2, 8).toUpperCase();
}
module.exports = {
  name: 'napthe',
  description: 'napthe.napthe_1868',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('napthe').setDescription('Gửi thẻ cào chờ Staff check tay').addStringOption(o => o.setName('nhamang').setDescription('Nhà mạng').setRequired(true).addChoices({
    name: 'Viettel',
    value: 'VIETTEL'
  }, {
    name: 'Mobifone',
    value: 'MOBIFONE'
  }, {
    name: 'Vinaphone',
    value: 'VINAPHONE'
  })).addStringOption(o => o.setName('serial').setDescription('Số serial thẻ').setRequired(true)).addStringOption(o => o.setName('mathe').setDescription('Mã thẻ (PIN)').setRequired(true)).addIntegerOption(o => o.setName('menh_gia').setDescription('Mệnh giá thẻ').setRequired(true).addChoices({
    name: '10,000 VNĐ',
    value: 10000
  }, {
    name: '20,000 VNĐ',
    value: 20000
  }, {
    name: '50,000 VNĐ',
    value: 50000
  }, {
    name: '100,000 VNĐ',
    value: 100000
  }, {
    name: '200,000 VNĐ',
    value: 200000
  }, {
    name: '500,000 VNĐ',
    value: 500000
  })),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const telco = interaction.options.getString('nhamang');
    const serial = interaction.options.getString('serial');
    const code = interaction.options.getString('mathe');
    const amount = interaction.options.getInteger('menh_gia');
    const orderId = genTransferCode();
    const user = interaction.user;
    const pendingFile = path.join(__dirname, '..', '..', '..', '..', 'config', 'stela_pending.json');
    let pendingData = {};
    if (fs.existsSync(pendingFile)) {
      pendingData = JSON.parse(fs.readFileSync(pendingFile, 'utf8'));
    }
    pendingData[orderId] = {
      id: orderId,
      type: 'card',
      userId: user.id,
      channelId: interaction.channelId,
      guildId: interaction.guildId || 'global',
      amount,
      telco,
      serial,
      code
    };
    fs.writeFileSync(pendingFile, JSON.stringify(pendingData, null, 2));
    const resEmbed = new EmbedBuilder().setColor(0x00BFFF).setTitle(i18n.get(lang, "napthe.napthe_1880")).setDescription(i18n.get(lang, "napthe.napthe_1881", {
      param0: orderId
    })).setFooter({
      text: i18n.get(lang, "napthe.napthe_1882")
    }).setTimestamp();
    await interaction.reply({
      embeds: [resEmbed],
      flags: 64
    });
    if (process.env.LOG_CHANNEL_ID) {
      const logChannel = client.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChannel) {
        let desc = i18n.get(lang, "napthe.napthe_1883", {
          param0: user.id,
          param1: user.id
        }) + i18n.get(lang, "napthe.napthe_1884") + i18n.get(lang, "napthe.napthe_1885", {
          param0: amount.toLocaleString()
        }) + i18n.get(lang, "napthe.napthe_1886", {
          param0: telco,
          param1: serial,
          param2: code
        });
        const logEmbed = new EmbedBuilder().setColor(0xFFA500).setTitle(i18n.get(lang, "napthe.napthe_1887")).setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n${desc}\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`).setFooter({
          text: i18n.get(lang, "napthe.napthe_1888")
        }).setTimestamp();
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`approve_${orderId}`).setLabel(i18n.get(lang, "napthe.napthe_1889")).setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId(`deny_${orderId}`).setLabel(i18n.get(lang, "napthe.napthe_1890")).setStyle(ButtonStyle.Danger));
        await logChannel.send({
          content: i18n.get(lang, "napthe.napthe_1891"),
          embeds: [logEmbed],
          components: [row]
        });
      }
    }
  }
};