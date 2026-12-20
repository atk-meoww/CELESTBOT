'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType
} = require('discord.js');
const axios = require('axios');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'build',
  description: 'Build server tu template Discord',
  category: 'AI',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('build').setDescription('Build server từ template Discord (discord.new/xxxx)').addStringOption(opt => opt.setName('code').setDescription('Mã template hoặc link (VD: discord.new/xyz123)').setRequired(true)),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    if (!isAdmin(interaction)) return interaction.reply({
      content: i18n.get(lang, "build.build_460"),
      flags: 64
    });
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    let code = '';
    if (isSlash) {
      code = interaction.options.getString('code');
      await interaction.deferReply();
    } else {
      const args = Array.from(arguments)[1];
      code = args[0];
      if (!code) return interaction.reply(i18n.get(lang, "build.build_461"));
    }
    const match = code.match(/(?:discord\.new\/|discord\.com\/template\/)?([a-zA-Z0-9-]+)/);
    const templateCode = match ? match[1] : code;
    try {
      const res = await axios.get(`https://discord.com/api/v10/guilds/templates/${templateCode}`);
      const template = res.data;
      if (!template || !template.serialized_source_guild) {
        throw new Error(i18n.get(lang, "build.build_462"));
      }
      const guildData = template.serialized_source_guild;
      const replyMsg = i18n.get(lang, "build.build_463", {
        param0: template.name
      });
      if (isSlash) await interaction.editReply(replyMsg);else await interaction.channel.send(replyMsg);
      const guild = interaction.guild;
      if (guildData.name) {
        await guild.setName(guildData.name).catch(() => {});
      }
      const roleMap = new Map();
      if (guildData.roles && guildData.roles.length > 0) {
        const rolesToCreate = guildData.roles.filter(r => r.id !== r.guild_id && r.name !== '@everyone');
        rolesToCreate.sort((a, b) => a.position - b.position);
        for (const r of rolesToCreate) {
          try {
            const newRole = await guild.roles.create({
              name: r.name,
              color: r.color,
              hoist: r.hoist,
              permissions: BigInt(r.permissions),
              mentionable: r.mentionable,
              reason: 'Build from Template'
            });
            roleMap.set(r.id, newRole.id);
          } catch (e) {
            console.error(i18n.get(lang, "build.build_464"), e.message);
          }
        }
      }
      if (guildData.channels && guildData.channels.length > 0) {
        const categories = guildData.channels.filter(c => c.type === 4);
        const channels = guildData.channels.filter(c => c.type !== 4);
        const categoryMap = new Map();

        for (const cat of categories) {
          try {
            const newCat = await guild.channels.create({
              name: cat.name,
              type: ChannelType.GuildCategory,
              reason: 'Build from Template'
            });
            categoryMap.set(cat.id, newCat.id);
          } catch (e) {
            console.error(i18n.get(lang, "build.build_465"), e.message);
          }
        }
        for (const ch of channels) {
          try {
            let chType = ChannelType.GuildText;
            if (ch.type === 2) chType = ChannelType.GuildVoice;else if (ch.type === 5) chType = ChannelType.GuildAnnouncement;else if (ch.type === 15) chType = ChannelType.GuildForum;
            await guild.channels.create({
              name: ch.name,
              type: chType,
              parent: ch.parent_id ? categoryMap.get(ch.parent_id) : null,
              topic: ch.topic || '',
              nsfw: ch.nsfw || false,
              rateLimitPerUser: ch.rate_limit_per_user || 0,
              reason: 'Build from Template'
            });
          } catch (e) {
            console.error(i18n.get(lang, "build.build_466"), e.message);
          }
        }
      }
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "build.build_467")).setDescription(i18n.get(lang, "build.build_468")).setFooter({
        text: i18n.get(lang, "build.build_469")
      });
      if (isSlash) await interaction.followUp({
        embeds: [embed]
      });else await interaction.channel.send({
        embeds: [embed]
      });
    } catch (err) {
      console.error(err);
      const errorMsg = i18n.get(lang, "build.build_470") + err.message;
      if (isSlash) await interaction.editReply(errorMsg);else await interaction.channel.send(errorMsg);
    }
  }
};