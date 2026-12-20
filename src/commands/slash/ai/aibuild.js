'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionsBitField
} = require('discord.js');
const {
  buildServerJSON
} = require('../../../utils/ai');
const {
  isAdmin
} = require('../../../handlers/utils');
const templateStore = new Map();
module.exports = {
  name: 'aibuild',
  description: 'aibuild.aibuild_444',
  category: 'AI',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('aibuild').setDescription('Dùng AI thiết kế cấu trúc server (Yêu cầu Quản trị viên)').addStringOption(opt => opt.setName('prompt').setDescription('Yêu cầu thiết kế (ví dụ: Tạo server game nhập vai)').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    if (!isAdmin(interaction)) return interaction.reply({
      content: i18n.get(lang, "aibuild.aibuild_447"),
      flags: 64
    });
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let prompt = '';
    if (isSlash) {
      prompt = interaction.options.getString('prompt');
      await interaction.deferReply();
    } else {
      const args = Array.from(arguments)[1];
      prompt = args.join(' ');
      if (!prompt) return interaction.reply(i18n.get(lang, "aibuild.aibuild_448"));
    }
    try {
      if (!isSlash) {
        interaction.reply(i18n.get(lang, "aibuild.aibuild_449"));
      }
      const struct = await buildServerJSON(prompt);
      const templateId = interaction.guild.id + '_' + Date.now();
      templateStore.set(templateId, struct);
      setTimeout(() => templateStore.delete(templateId), 10 * 60 * 1000);
      const embed = new EmbedBuilder().setColor(0x5865F2).setTitle('🏗️ AI Server Blueprint').setDescription(i18n.get(lang, "aibuild.aibuild_450", {
        param0: struct.name || 'Server Mới',
        param1: struct.roles?.length || 0,
        param2: struct.categories?.length || 0
      })).setFooter({
        text: i18n.get(lang, "aibuild.aibuild_451")
      });
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`aibuild_apply_${templateId}`).setLabel('Apply Template').setStyle(ButtonStyle.Success));
      const replyData = {
        embeds: [embed],
        components: [row]
      };
      if (isSlash) await interaction.editReply(replyData);else await interaction.channel.send(replyData);
    } catch (err) {
      console.error(err);
      const errorMsg = i18n.get(lang, "aibuild.aibuild_452") + err.message;
      if (isSlash) await interaction.editReply(errorMsg);else await interaction.channel.send(errorMsg);
    }
  },
  async handleButton(interaction) {
    const templateId = interaction.customId.replace('aibuild_apply_', '');
    const struct = templateStore.get(templateId);
    if (!struct) return interaction.reply({
      content: i18n.get(lang, "aibuild.aibuild_453"),
      flags: 64
    });
    if (!isAdmin(interaction)) return interaction.reply({
      content: i18n.get(lang, "aibuild.aibuild_454"),
      flags: 64
    });
    await interaction.update({
      content: i18n.get(lang, "aibuild.aibuild_455"),
      components: [],
      embeds: []
    });
    const guild = interaction.guild;
    try {
      if (struct.name) await guild.setName(struct.name).catch(() => {});
      if (struct.roles) {
        for (const r of struct.roles) {
          try {
            await guild.roles.create({
              name: r.name,
              color: r.color || '#99aab5',
              hoist: r.hoist || false,
              reason: 'AI Build Server'
            });
          } catch (e) {}
        }
      }
      if (struct.categories) {
        for (const cat of struct.categories) {
          try {
            const category = await guild.channels.create({
              name: cat.name,
              type: ChannelType.GuildCategory,
              reason: 'AI Build Server'
            });
            if (cat.channels) {
              for (const ch of cat.channels) {
                await guild.channels.create({
                  name: ch.name,
                  type: ch.type === 2 ? ChannelType.GuildVoice : ChannelType.GuildText,
                  parent: category.id,
                  topic: ch.topic || '',
                  reason: 'AI Build Server'
                });
              }
            }
          } catch (e) {}
        }
      }
      await interaction.followUp(i18n.get(lang, "aibuild.aibuild_456"));
      templateStore.delete(templateId);
    } catch (err) {
      console.error(err);
      await interaction.followUp(i18n.get(lang, "aibuild.aibuild_457"));
    }
  }
};