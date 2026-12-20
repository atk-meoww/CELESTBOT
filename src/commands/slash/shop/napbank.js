'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
function genTransferCode() {
  return 'STELA_' + Math.random().toString(36).substring(2, 8).toUpperCase();
}
module.exports = {
  name: 'napbank',
  description: 'napbank.napbank_1853',
  category: 'Shop',
  data: new SlashCommandBuilder().setName('napbank').setDescription('Tạo đơn nạp qua ngân hàng').addIntegerOption(o => o.setName('sotien').setDescription('Số tiền chuyển khoản').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const amount = interaction.options.getInteger('sotien');
    const orderId = genTransferCode();
    const user = interaction.user;
    const pendingFile = path.join(__dirname, '..', '..', '..', '..', 'config', 'stela_pending.json');
    let pendingData = {};
    if (fs.existsSync(pendingFile)) {
      pendingData = JSON.parse(fs.readFileSync(pendingFile, 'utf8'));
    }
    pendingData[orderId] = {
      id: orderId,
      type: 'bank',
      userId: user.id,
      channelId: interaction.channelId,
      guildId: interaction.guildId || 'global',
      amount
    };
    fs.writeFileSync(pendingFile, JSON.stringify(pendingData, null, 2));
    const bankEmbed = new EmbedBuilder().setColor(0x5865F2).setTitle(i18n.get(lang, "napbank.napbank_1856")).setDescription(i18n.get(lang, "napbank.napbank_1857", {
      param0: amount.toLocaleString(),
      param1: orderId
    })).setImage('https://files.catbox.moe/vewxgh.jpg').setFooter({
      text: i18n.get(lang, "napbank.napbank_1858")
    }).setTimestamp();
    await interaction.reply({
      embeds: [bankEmbed]
    });
    if (process.env.LOG_CHANNEL_ID) {
      const logChannel = client.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChannel) {
        let desc = i18n.get(lang, "napbank.napbank_1859", {
          param0: user.id,
          param1: user.id
        }) + i18n.get(lang, "napbank.napbank_1860") + i18n.get(lang, "napbank.napbank_1861", {
          param0: amount.toLocaleString()
        }) + i18n.get(lang, "napbank.napbank_1862", {
          param0: orderId
        });
        const logEmbed = new EmbedBuilder().setColor(0xFFA500).setTitle(i18n.get(lang, "napbank.napbank_1863")).setDescription(`▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n${desc}\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`).setFooter({
          text: i18n.get(lang, "napbank.napbank_1864")
        }).setTimestamp();
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`approve_${orderId}`).setLabel(i18n.get(lang, "napbank.napbank_1865")).setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId(`deny_${orderId}`).setLabel(i18n.get(lang, "napbank.napbank_1866")).setStyle(ButtonStyle.Danger));
        await logChannel.send({
          content: i18n.get(lang, "napbank.napbank_1867"),
          embeds: [logEmbed],
          components: [row]
        });
      }
    }
  }
};