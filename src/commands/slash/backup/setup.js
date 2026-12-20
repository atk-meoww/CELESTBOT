'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');
const fetch = require('node-fetch');
module.exports = {
  name: 'setup',
  description: 'setup.setup_535',
  category: 'Backup',
  data: new SlashCommandBuilder().setName('backup-setup').setDescription('Sao lưu hoặc khôi phục Server').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(sub => sub.setName('create').setDescription('Xuất cấu trúc Server hiện tại thành file JSON')).addSubcommand(sub => sub.setName('load').setDescription('Khôi phục cấu trúc Server từ file JSON').addAttachmentOption(opt => opt.setName('file').setDescription('File JSON chứa cấu trúc Server').setRequired(true)).addBooleanOption(opt => opt.setName('delete_old').setDescription('Xóa toàn bộ Role và Kênh cũ trước khi khôi phục? (Mặc định: Không)').setRequired(false))),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const subCmd = interaction.options.getSubcommand();
    if (subCmd === 'create') {
      await interaction.deferReply({
        flags: 64
      });
      const guild = interaction.guild;
      const backupData = {
        name: guild.name,
        iconURL: guild.iconURL(),
        roles: [],
        categories: [],
        channels: []
      };
      const roles = guild.roles.cache.sort((a, b) => b.position - a.position);
      roles.forEach(role => {
        if (!role.managed && role.id !== guild.id) {
          backupData.roles.push({
            oldId: role.id,
            name: role.name,
            color: role.hexColor,
            hoist: role.hoist,
            permissions: role.permissions.bitfield.toString(),
            mentionable: role.mentionable
          });
        }
      });
      const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).sort((a, b) => a.position - b.position);
      categories.forEach(cat => {
        backupData.categories.push({
          oldId: cat.id,
          name: cat.name,
          permissions: cat.permissionOverwrites.cache.map(p => ({
            id: p.id,
            type: p.type,
            allow: p.allow.bitfield.toString(),
            deny: p.deny.bitfield.toString()
          }))
        });
      });
      const channels = guild.channels.cache.filter(c => c.type !== ChannelType.GuildCategory).sort((a, b) => a.position - b.position);
      channels.forEach(ch => {
        backupData.channels.push({
          oldId: ch.id,
          name: ch.name,
          type: ch.type,
          parentId: ch.parentId,
          topic: ch.topic,
          nsfw: ch.nsfw,
          rateLimitPerUser: ch.rateLimitPerUser,
          userLimit: ch.userLimit,
          permissions: ch.permissionOverwrites.cache.map(p => ({
            id: p.id,
            type: p.type,
            allow: p.allow.bitfield.toString(),
            deny: p.deny.bitfield.toString()
          }))
        });
      });
      const buffer = Buffer.from(JSON.stringify(backupData, null, 2));
      const attachment = new AttachmentBuilder(buffer, {
        name: `backup-${guild.id}.json`
      });
      const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(i18n.get(lang, "setup.setup_541")).setDescription(i18n.get(lang, "setup.setup_542", {
        param0: backupData.roles.length,
        param1: backupData.categories.length,
        param2: backupData.channels.length
      }));
      await interaction.editReply({
        embeds: [embed],
        files: [attachment]
      });
    } else if (subCmd === 'load') {
      const file = interaction.options.getAttachment('file');
      const deleteOld = interaction.options.getBoolean('delete_old') || false;
      if (!file.name.endsWith('.json')) {
        return interaction.reply({
          content: i18n.get(lang, "setup.setup_543"),
          flags: 64
        });
      }
      await interaction.deferReply();
      try {
        const response = await fetch(file.url);
        const backupData = await response.json();
        const guild = interaction.guild;
        let statusMsg = await interaction.editReply({
          content: i18n.get(lang, "setup.setup_544")
        });

        if (deleteOld) {
          await interaction.editReply({
            content: i18n.get(lang, "setup.setup_545")
          });
          for (const ch of guild.channels.cache.values()) {
            if (ch.deletable) await ch.delete().catch(() => {});
          }
          for (const role of guild.roles.cache.values()) {
            if (role.editable && role.id !== guild.id) await role.delete().catch(() => {});
          }
        }

        const idMap = new Map();
        idMap.set(guild.id, guild.id);
        let createdRoles = 0, createdCats = 0, createdChs = 0, errors = [];

        await interaction.editReply({
          content: i18n.get(lang, "setup.setup_546")
        });
        const rList = backupData.roles || [];
        for (const rData of rList) {
          try {
            const newRole = await guild.roles.create({
              name: rData.name,
              color: rData.color || rData.hexColor || undefined,
              hoist: rData.hoist ?? false,
              permissions: rData.permissions ? BigInt(rData.permissions) : 0n,
              mentionable: rData.mentionable ?? false,
              reason: 'Server Restore'
            });
            idMap.set(rData.oldId || rData.id, newRole.id);
            createdRoles++;
          } catch (e) {
            errors.push(`Role "${rData.name}": ${e.message}`);
          }
        }

        const parsePermissions = (permsData) => {
          if (!permsData || !Array.isArray(permsData)) return [];
          return permsData.map(p => {
            let targetId = idMap.get(p.id) || p.id;
            return {
              id: targetId,
              type: p.type ?? 0,
              allow: BigInt(p.allow || '0'),
              deny: BigInt(p.deny || '0')
            };
          }).filter(p => guild.roles.cache.has(p.id) || guild.members.cache.has(p.id));
        };

        let categoryList = backupData.categories || [];
        let channelList = backupData.channels || [];

        if (categoryList.length === 0 && channelList.length > 0) {
          categoryList = channelList.filter(ch =>
            ch.type === ChannelType.GuildCategory || ch.type === 4
          );
          channelList = channelList.filter(ch =>
            ch.type !== ChannelType.GuildCategory && ch.type !== 4
          );
        }

        await interaction.editReply({
          content: i18n.get(lang, "setup.setup_548")
        });
        for (const cData of categoryList) {
          try {
            const newCat = await guild.channels.create({
              name: cData.name,
              type: ChannelType.GuildCategory,
              permissionOverwrites: parsePermissions(cData.permissions || cData.permissionOverwrites)
            });
            idMap.set(cData.oldId || cData.id, newCat.id);
            createdCats++;
          } catch (e) {
            errors.push(`Category "${cData.name}": ${e.message}`);
          }
        }

        await interaction.editReply({
          content: i18n.get(lang, "setup.setup_550")
        });
        for (const chData of channelList) {
          try {
            const parentKey = chData.parentId || chData.parent;
            await guild.channels.create({
              name: chData.name,
              type: chData.type,
              parent: idMap.get(parentKey) || null,
              topic: chData.topic || undefined,
              nsfw: chData.nsfw ?? false,
              rateLimitPerUser: chData.rateLimitPerUser || 0,
              userLimit: chData.userLimit || 0,
              bitrate: chData.bitrate || undefined,
              permissionOverwrites: parsePermissions(chData.permissions || chData.permissionOverwrites)
            });
            createdChs++;
          } catch (e) {
            errors.push(`Channel "${chData.name}": ${e.message}`);
          }
        }

        const desc = [
          `📂 File: **${file.name}**`,
          `🎭 Role đã tạo: **${createdRoles}**`,
          `📁 Category đã tạo: **${createdCats}**`,
          `💬 Kênh đã tạo: **${createdChs}**`
        ];
        if (errors.length > 0) {
          desc.push(`\n⚠️ **${errors.length} lỗi:**\n${errors.slice(0, 15).map(e => `• ${e}`).join('\n')}`);
        }
        const embed = new EmbedBuilder()
          .setColor(errors.length > 0 ? 0xF59E0B : 0x00FF00)
          .setTitle(i18n.get(lang, "setup.setup_552"))
          .setDescription(desc.join('\n'))
          .setFooter({ text: i18n.get(lang, "setup.setup_554") });
        await interaction.editReply({
          content: null,
          embeds: [embed]
        });
      } catch (err) {
        console.error('[Backup Load Error]', err);
        await interaction.editReply({
          content: i18n.get(lang, "setup.setup_555") + "\n```js\n" + (err.message || err) + "\n```"
        }).catch(() => {});
      }
    }
  }
};