'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');
module.exports = {
  name: 'don',
  aliases: ['don', 'form'],
  description: 'don.don_60',
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('don').setDescription('📋 Yêu cầu người dùng cung cấp thông tin cá nhân trước giao dịch').addUserOption(o => o.setName('user').setDescription('Người dùng cần yêu cầu').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do / loại giao dịch').setRequired(false)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let targetUser, reason;
    if (isSlash) {
      targetUser = interactionOrMessage.options.getUser('user');
      reason = interactionOrMessage.options.getString('reason') || i18n.get(lang, "don.don_64");
    } else {
      const userId = args[0]?.replace(/[<@!>]/g, '');
      targetUser = userId ? await client.users.fetch(userId).catch(() => null) : null;
      reason = args.slice(1).join(' ') || i18n.get(lang, "don.don_65");
    }
    if (!targetUser) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "don.don_66"))]
      });
    }
    const formId = 'don_' + Date.now();
    const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "don.don_67")).setDescription('**' + actor.username + i18n.get(lang, "don.don_68") + targetUser.username + i18n.get(lang, "don.don_69") + i18n.get(lang, "don.don_70") + reason + '\n\n' + '⚠️ ' + targetUser.toString() + i18n.get(lang, "don.don_71")).setFooter({
      text: i18n.get(lang, "don.don_72")
    }).setTimestamp();
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(formId).setLabel(i18n.get(lang, "don.don_73")).setStyle(ButtonStyle.Primary), new ButtonBuilder().setCustomId(formId + '_cancel').setLabel(i18n.get(lang, "don.don_74")).setStyle(ButtonStyle.Danger));
    const msg = await interactionOrMessage.reply({
      content: targetUser.toString(),
      embeds: [embed],
      components: [row],
      fetchReply: true
    });
    const collector = msg.createMessageComponentCollector({
      time: 300000
    });
    collector.on('collect', async i => {
      if (i.customId === formId + '_cancel') {
        if (i.user.id !== targetUser.id) return i.reply({
          content: i18n.get(lang, "don.don_75") + targetUser.username + i18n.get(lang, "don.don_76"),
          flags: 64
        });
        await i.update({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription('❌ **' + targetUser.username + i18n.get(lang, "don.don_77"))],
          components: []
        });
        collector.stop();
        return;
      }
      if (i.customId === formId) {
        if (i.user.id !== targetUser.id) return i.reply({
          content: i18n.get(lang, "don.don_78") + targetUser.username + i18n.get(lang, "don.don_79"),
          flags: 64
        });
        const modal = new ModalBuilder().setCustomId(formId + '_modal').setTitle(i18n.get(lang, "don.don_80"));
        modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('name').setLabel(i18n.get(lang, "don.don_81")).setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder(i18n.get(lang, "don.don_82"))), new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('phone').setLabel(i18n.get(lang, "don.don_83")).setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('0912345678')), new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('address').setLabel(i18n.get(lang, "don.don_84")).setStyle(TextInputStyle.Paragraph).setRequired(false).setPlaceholder(i18n.get(lang, "don.don_85"))), new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('note').setLabel(i18n.get(lang, "don.don_86")).setStyle(TextInputStyle.Paragraph).setRequired(false).setPlaceholder(i18n.get(lang, "don.don_87"))));
        await i.showModal(modal);
        try {
          const modalResponse = await i.awaitModalSubmit({
            time: 300000
          });
          const name = modalResponse.fields.getTextInputValue('name');
          const phone = modalResponse.fields.getTextInputValue('phone');
          const address = modalResponse.fields.getTextInputValue('address') || i18n.get(lang, "don.don_88");
          const note = modalResponse.fields.getTextInputValue('note') || i18n.get(lang, "don.don_89");
          const resultEmbed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "don.don_90")).addFields({
            name: i18n.get(lang, "don.don_91"),
            value: targetUser.toString(),
            inline: true
          }, {
            name: i18n.get(lang, "don.don_92"),
            value: reason,
            inline: true
          }, {
            name: i18n.get(lang, "don.don_93"),
            value: name,
            inline: true
          }, {
            name: i18n.get(lang, "don.don_94"),
            value: '||' + phone + '||',
            inline: true
          }, {
            name: i18n.get(lang, "don.don_95"),
            value: '||' + address + '||',
            inline: false
          }, {
            name: i18n.get(lang, "don.don_96"),
            value: note,
            inline: false
          }).setFooter({
            text: i18n.get(lang, "don.don_97")
          }).setTimestamp();
          await modalResponse.update({
            embeds: [resultEmbed],
            components: []
          });
          collector.stop();
        } catch {}
      }
    });
  }
};