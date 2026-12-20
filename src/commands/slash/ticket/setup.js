'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
const fs = require('fs');
const path = require('path');
let categories = require('../../../../config/categories.json');
module.exports = {
  name: 'ticket',
  aliases: ['ticketsetup'],
  description: 'setup.setup_2034',
  category: 'Ticket',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('ticket').setDescription('Hệ thống ticket').addSubcommand(sub => sub.setName('setup').setDescription('Tạo panel ticket trong kênh này')).addSubcommand(sub => sub.setName('updatepanel').setDescription('Cập nhật panel ticket cũ (khi thêm/sửa danh mục)').addStringOption(o => o.setName('message_id').setDescription('ID của tin nhắn panel cũ').setRequired(true))).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id)) {
      const errEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "setup.setup_2039")).setFooter({
        text: i18n.get(lang, "setup.setup_2040")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [errEmbed]
      });
    }
    if (isSlash) await interactionOrMessage.deferReply({
      flags: 64
    });
    const guild = interactionOrMessage.guild;
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || '').toLowerCase();
    try {
      if (sub === 'updatepanel') {
        const msgId = isSlash ? interactionOrMessage.options.getString('message_id') : args[1];
        if (!msgId) return isSlash ? interactionOrMessage.editReply(i18n.get(lang, "setup.setup_2041")) : interactionOrMessage.reply(i18n.get(lang, "setup.setup_2042"));
        const panelMsg = await interactionOrMessage.channel.messages.fetch(msgId).catch(() => null);
        if (!panelMsg) return isSlash ? interactionOrMessage.editReply(i18n.get(lang, "setup.setup_2043")) : interactionOrMessage.reply(i18n.get(lang, "setup.setup_2044"));
        delete require.cache[require.resolve('../../../../config/categories.json')];
        const latestCategories = require('../../../../config/categories.json');
        const options = latestCategories.map(cat => new StringSelectMenuOptionBuilder().setLabel(cat.label).setValue(cat.value).setDescription((cat.description || cat.label).slice(0, 100)).setEmoji(cat.emoji));
        const selectMenu = new StringSelectMenuBuilder().setCustomId('ticket_category_select').setPlaceholder(i18n.get(lang, "setup.setup_2045")).addOptions(options);
        const row = new ActionRowBuilder().addComponents(selectMenu);
        const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "setup.setup_2046")).setDescription(i18n.get(lang, "setup.setup_2047") + i18n.get(lang, "setup.setup_2048") + i18n.get(lang, "setup.setup_2049") + i18n.get(lang, "setup.setup_2050")).setThumbnail(guild.iconURL({
          dynamic: true
        }) || null).setImage(process.env.TICKET_WELCOME_GIF || 'https://cdn.discordapp.com/attachments/1183756286392131664/1301041120465584209/logo-KL.png').setFooter({
          text: i18n.get(lang, "setup.setup_2051")
        }).setTimestamp();
        await panelMsg.edit({
          embeds: [embed],
          components: [row]
        });
        return isSlash ? interactionOrMessage.editReply({
          content: i18n.get(lang, "setup.setup_2052")
        }) : interactionOrMessage.reply({
          content: i18n.get(lang, "setup.setup_2053")
        });
      }
      let mainCategory = guild.channels.cache.find(c => c.name === '🎫 TICKET SYSTEM' && c.type === ChannelType.GuildCategory);
      if (!mainCategory) {
        mainCategory = await guild.channels.create({
          name: '🎫 TICKET SYSTEM',
          type: ChannelType.GuildCategory,
          reason: 'Setup Ticket System'
        });
      }
      let transcriptsChannel = guild.channels.cache.find(c => c.name === 'transcripts' && c.parentId === mainCategory.id);
      if (!transcriptsChannel) {
        transcriptsChannel = await guild.channels.create({
          name: 'transcripts',
          type: ChannelType.GuildText,
          parent: mainCategory.id,
          permissionOverwrites: [{
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel]
          }, {
            id: client.user.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
          }],
          reason: 'Setup Ticket System'
        });
      }
      const adminRoleName = "₊˚ʚ-ᗢ₊˚ Ticket Admin'✧-ﾟ";
      let adminRole = guild.roles.cache.find(r => r.name === adminRoleName);
      if (!adminRole) {
        adminRole = await guild.roles.create({
          name: adminRoleName,
          color: '#ff4757',
          reason: 'Setup Ticket System (Admin Role)'
        });
      }
      const supportRoleName = "₊˚ʚ-ᗢ₊˚ Ticket Support'✧-ﾟ";
      let supportRole = guild.roles.cache.find(r => r.name === supportRoleName);
      if (!supportRole) {
        supportRole = await guild.roles.create({
          name: supportRoleName,
          color: '#3498db',
          reason: 'Setup Ticket System (Support Role)'
        });
      }
      const envPath = path.join(__dirname, '../../../../.env');
      if (fs.existsSync(envPath)) {
        let envData = fs.readFileSync(envPath, 'utf8');
        if (envData.includes('TICKET_LOG_CHANNEL=')) {
          envData = envData.replace(/TICKET_LOG_CHANNEL=.*/g, `TICKET_LOG_CHANNEL=${transcriptsChannel.id}`);
        } else {
          envData += `\nTICKET_LOG_CHANNEL=${transcriptsChannel.id}\n`;
        }
        if (envData.includes('TICKET_ADMIN_ROLE_ID=')) {
          envData = envData.replace(/TICKET_ADMIN_ROLE_ID=.*/g, `TICKET_ADMIN_ROLE_ID=${adminRole.id}`);
        } else {
          envData += `TICKET_ADMIN_ROLE_ID=${adminRole.id}\n`;
        }
        if (envData.includes('TICKET_HELPER_ROLE_ID=')) {
          envData = envData.replace(/TICKET_HELPER_ROLE_ID=.*/g, `TICKET_HELPER_ROLE_ID=${supportRole.id}`);
        } else {
          envData += `TICKET_HELPER_ROLE_ID=${supportRole.id}\n`;
        }
        fs.writeFileSync(envPath, envData);
      }
      process.env.TICKET_LOG_CHANNEL = transcriptsChannel.id;
      process.env.TICKET_ADMIN_ROLE_ID = adminRole.id;
      process.env.TICKET_HELPER_ROLE_ID = supportRole.id;
      let updatedCategories = false;
      for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        let catChannel = guild.channels.cache.find(c => c.name === cat.parentCategoryName && c.type === ChannelType.GuildCategory);
        if (!catChannel) {
          catChannel = await guild.channels.create({
            name: cat.parentCategoryName,
            type: ChannelType.GuildCategory,
            reason: 'Setup Ticket System'
          });
        }
        if (cat.categoryId !== catChannel.id) {
          categories[i].categoryId = catChannel.id;
          updatedCategories = true;
        }
      }
      if (updatedCategories) {
        fs.writeFileSync(path.join(__dirname, '../../../../config/categories.json'), JSON.stringify(categories, null, 2));
      }
      let panelChannel = guild.channels.cache.find(c => c.name === '🎟︱ᴛɪᴄᴋᴇᴛ' && c.parentId === mainCategory.id);
      if (!panelChannel) {
        panelChannel = await guild.channels.create({
          name: '🎟︱ᴛɪᴄᴋᴇᴛ',
          type: ChannelType.GuildText,
          parent: mainCategory.id,
          permissionOverwrites: [{
            id: guild.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
            deny: [PermissionFlagsBits.SendMessages]
          }, {
            id: client.user.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
          }],
          reason: 'Setup Ticket System'
        });
      }
      const options = categories.map(cat => new StringSelectMenuOptionBuilder().setLabel(cat.label).setValue(cat.value).setDescription((cat.description || cat.label).slice(0, 100)).setEmoji(cat.emoji));
      const selectMenu = new StringSelectMenuBuilder().setCustomId('ticket_category_select').setPlaceholder(i18n.get(lang, "setup.setup_2054")).addOptions(options);
      const row = new ActionRowBuilder().addComponents(selectMenu);
      const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "setup.setup_2055")).setDescription(i18n.get(lang, "setup.setup_2056") + i18n.get(lang, "setup.setup_2057") + i18n.get(lang, "setup.setup_2058") + i18n.get(lang, "setup.setup_2059")).setThumbnail(guild.iconURL({
        dynamic: true
      }) || null).setImage(process.env.TICKET_WELCOME_GIF || 'https://cdn.discordapp.com/attachments/1183756286392131664/1301041120465584209/logo-KL.png').setFooter({
        text: i18n.get(lang, "setup.setup_2060")
      }).setTimestamp();
      await panelChannel.send({
        embeds: [embed],
        components: [row]
      });
      if (isSlash) {
        await interactionOrMessage.editReply({
          content: i18n.get(lang, "setup.setup_2061", {
            param0: panelChannel.id
          })
        });
      } else {
        await interactionOrMessage.reply({
          content: i18n.get(lang, "setup.setup_2062", {
            param0: panelChannel.id
          })
        });
      }
    } catch (err) {
      console.error(err);
      if (isSlash) await interactionOrMessage.editReply(i18n.get(lang, "setup.setup_2063") + err.message);else await interactionOrMessage.reply(i18n.get(lang, "setup.setup_2064") + err.message);
    }
  }
};