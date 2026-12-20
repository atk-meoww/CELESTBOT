'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'setup',
  aliases: ['setup'],
  description: 'setup.setup_237',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('setup').setDescription('⚡ Thiết lập server').addSubcommand(s => s.setName('channel').setDescription('📁 Quản lý kênh — tạo, đổi tên, xóa, di chuyển, topic').addStringOption(o => o.setName('action').setDescription('Hành động').setRequired(true).addChoices({
    name: 'setup.setup_241',
    value: 'create_text'
  }, {
    name: 'setup.setup_242',
    value: 'create_voice'
  }, {
    name: 'setup.setup_243',
    value: 'rename'
  }, {
    name: 'setup.setup_244',
    value: 'topic'
  }, {
    name: 'setup.setup_245',
    value: 'delete'
  }, {
    name: 'setup.setup_246',
    value: 'move'
  })).addStringOption(o => o.setName('name').setDescription('Tên kênh / tên mới').setRequired(true)).addChannelOption(o => o.setName('channel').setDescription('Kênh cần thao tác (cho rename/topic/delete/move)').setRequired(false)).addChannelOption(o => o.setName('category').setDescription('Category đích (cho create/move)').setRequired(false))).addSubcommand(s => s.setName('bulk').setDescription('⚡ Thực hiện nhiều loại thay đổi cùng lúc').addStringOption(o => o.setName('action').setDescription('Hành động').setRequired(true).addChoices({
    name: 'setup.setup_252',
    value: 'server_name'
  }, {
    name: 'setup.setup_253',
    value: 'server_icon'
  }, {
    name: 'setup.setup_254',
    value: 'prefix'
  }, {
    name: 'setup.setup_255',
    value: 'clean_channels'
  })).addStringOption(o => o.setName('value').setDescription('Giá trị mới').setRequired(true))).addSubcommand(s => s.setName('perms').setDescription('🔒 Setup quyền kênh — set quyền, lock/unlock, slowmode').addStringOption(o => o.setName('action').setDescription('Hành động').setRequired(true).addChoices({
    name: 'setup.setup_259',
    value: 'lock'
  }, {
    name: 'setup.setup_260',
    value: 'unlock'
  }, {
    name: 'Set slowmode',
    value: 'slowmode'
  }, {
    name: 'setup.setup_261',
    value: 'deny_send'
  }, {
    name: 'setup.setup_262',
    value: 'allow_send'
  })).addChannelOption(o => o.setName('channel').setDescription('Kênh').setRequired(false)).addRoleOption(o => o.setName('role').setDescription('Role (cho deny/allow)').setRequired(false)).addStringOption(o => o.setName('value').setDescription('Giá trị (vd: số giây slowmode)').setRequired(false))).addSubcommand(s => s.setName('role').setDescription('🎭 Quản lý role — tạo, đổi tên, màu, xóa, cấp/gỡ role').addStringOption(o => o.setName('action').setDescription('Hành động').setRequired(true).addChoices({
    name: 'setup.setup_267',
    value: 'create'
  }, {
    name: 'setup.setup_268',
    value: 'rename'
  }, {
    name: 'setup.setup_269',
    value: 'color'
  }, {
    name: 'setup.setup_270',
    value: 'delete'
  })).addRoleOption(o => o.setName('role').setDescription('Role cần thao tác (cho rename/color/delete)').setRequired(false)).addStringOption(o => o.setName('value').setDescription('Tên mới / Mã màu hex (vd: #FF0000)').setRequired(false))).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions?.has('ManageGuild')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_273")).setFooter({
          text: i18n.get(lang, "setup.setup_274")
        })],
        flags: 64
      });
    }
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || '').toLowerCase();
    if (sub === 'channel') {
      const action = isSlash ? interactionOrMessage.options.getString('action') : args[1];
      const name = isSlash ? interactionOrMessage.options.getString('name') : args.slice(2).join(' ');
      const targetChannel = isSlash ? interactionOrMessage.options.getChannel('channel') : null;
      const category = isSlash ? interactionOrMessage.options.getChannel('category') : null;
      if (!action || !name) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_275"))]
      });
      try {
        if (action === 'create_text') {
          const ch = await guild.channels.create({
            name,
            type: ChannelType.GuildText,
            parent: category?.id || null
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_276") + ch.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_277")
            })]
          });
        }
        if (action === 'create_voice') {
          const ch = await guild.channels.create({
            name,
            type: ChannelType.GuildVoice,
            parent: category?.id || null
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_278") + ch.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_279")
            })]
          });
        }
        if (action === 'rename') {
          if (!targetChannel) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_280"))]
          });
          const oldName = targetChannel.name;
          await targetChannel.setName(name);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_281") + oldName + '` → `' + name + '`').setFooter({
              text: i18n.get(lang, "setup.setup_282")
            })]
          });
        }
        if (action === 'topic') {
          if (!targetChannel) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_283"))]
          });
          await targetChannel.setTopic(name);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_284") + targetChannel.toString() + i18n.get(lang, "setup.setup_285") + name).setFooter({
              text: i18n.get(lang, "setup.setup_286")
            })]
          });
        }
        if (action === 'delete') {
          if (!targetChannel) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_287"))]
          });
          const chName = targetChannel.name;
          await targetChannel.delete(i18n.get(lang, "setup.setup_288") + actor.username);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_289") + chName + '`').setFooter({
              text: i18n.get(lang, "setup.setup_290")
            })]
          });
        }
        if (action === 'move') {
          if (!targetChannel || !category) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_291"))]
          });
          await targetChannel.setParent(category.id);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_292") + targetChannel.toString() + i18n.get(lang, "setup.setup_293") + category.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_294")
            })]
          });
        }
      } catch (err) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_295") + err.message + '`')]
        });
      }
    }
    if (sub === 'bulk') {
      const action = isSlash ? interactionOrMessage.options.getString('action') : args[1];
      const value = isSlash ? interactionOrMessage.options.getString('value') : args.slice(2).join(' ');
      if (!action || !value) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_296"))]
      });
      try {
        if (action === 'server_name') {
          const oldName = guild.name;
          await guild.setName(value);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_297") + oldName + '` → `' + value + '`').setFooter({
              text: i18n.get(lang, "setup.setup_298")
            })]
          });
        }
        if (action === 'server_icon') {
          await guild.setIcon(value);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_299")).setThumbnail(value).setFooter({
              text: i18n.get(lang, "setup.setup_300")
            })]
          });
        }
        if (action === 'prefix') {
          const GuildConfig = require('../../../models/GuildConfig');
          const [config] = await GuildConfig.findOrCreate({
            where: {
              guildId: guild.id
            },
            defaults: {
              prefix: value
            }
          });
          await config.update({
            prefix: value
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_301") + value + '`').setFooter({
              text: i18n.get(lang, "setup.setup_302")
            })]
          });
        }
        if (action === 'clean_channels') {
          const threshold = parseInt(value) || 0;
          let cleaned = 0;
          const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
          for (const [, ch] of textChannels) {
            try {
              const messages = await ch.messages.fetch({
                limit: 1
              });
              if (messages.size <= threshold) {
                await ch.delete(i18n.get(lang, "setup.setup_303") + actor.username);
                cleaned++;
              }
            } catch {}
          }
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_304") + cleaned + i18n.get(lang, "setup.setup_305") + threshold + i18n.get(lang, "setup.setup_306")).setFooter({
              text: i18n.get(lang, "setup.setup_307")
            })]
          });
        }
      } catch (err) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_308") + err.message + '`')]
        });
      }
    }
    if (sub === 'perms') {
      const action = isSlash ? interactionOrMessage.options.getString('action') : args[1];
      const channel = (isSlash ? interactionOrMessage.options.getChannel('channel') : null) || interactionOrMessage.channel;
      const role = isSlash ? interactionOrMessage.options.getRole('role') : null;
      const value = isSlash ? interactionOrMessage.options.getString('value') : args[2];
      try {
        if (action === 'lock') {
          await channel.permissionOverwrites.edit(guild.id, {
            SendMessages: false
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_309") + channel.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_310")
            })]
          });
        }
        if (action === 'unlock') {
          await channel.permissionOverwrites.edit(guild.id, {
            SendMessages: true
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_311") + channel.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_312")
            })]
          });
        }
        if (action === 'slowmode') {
          const sec = parseInt(value) || 0;
          await channel.setRateLimitPerUser(sec);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(sec > 0 ? '🐌 Slowmode **' + sec + 's** cho ' + channel.toString() : i18n.get(lang, "setup.setup_313") + channel.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_314")
            })]
          });
        }
        if (action === 'deny_send' && role) {
          await channel.permissionOverwrites.edit(role.id, {
            SendMessages: false
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_315") + role.toString() + i18n.get(lang, "setup.setup_316") + channel.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_317")
            })]
          });
        }
        if (action === 'allow_send' && role) {
          await channel.permissionOverwrites.edit(role.id, {
            SendMessages: true
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_318") + role.toString() + i18n.get(lang, "setup.setup_319") + channel.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_320")
            })]
          });
        }
      } catch (err) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_321") + err.message + '`')]
        });
      }
    }
    if (sub === 'role') {
      const action = isSlash ? interactionOrMessage.options.getString('action') : args[1];
      const role = isSlash ? interactionOrMessage.options.getRole('role') : null;
      const value = isSlash ? interactionOrMessage.options.getString('value') : args.slice(2).join(' ');
      try {
        if (action === 'create') {
          if (!value) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_322"))]
          });
          const newRole = await guild.roles.create({
            name: value,
            reason: i18n.get(lang, "setup.setup_323") + actor.username
          });
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_324") + newRole.toString()).setFooter({
              text: i18n.get(lang, "setup.setup_325")
            })]
          });
        }
        if (action === 'rename') {
          if (!role || !value) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_326"))]
          });
          const oldName = role.name;
          await role.setName(value);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setup.setup_327") + oldName + '` → `' + value + '`').setFooter({
              text: i18n.get(lang, "setup.setup_328")
            })]
          });
        }
        if (action === 'color') {
          if (!role || !value) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_329"))]
          });
          await role.setColor(value);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(parseInt(value.replace('#', ''), 16) || 0x00D26A).setDescription(i18n.get(lang, "setup.setup_330") + role.toString() + i18n.get(lang, "setup.setup_331") + value + '`').setFooter({
              text: i18n.get(lang, "setup.setup_332")
            })]
          });
        }
        if (action === 'delete') {
          if (!role) return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_333"))]
          });
          const name = role.name;
          await role.delete(i18n.get(lang, "setup.setup_334") + actor.username);
          return interactionOrMessage.reply({
            embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_335") + name + '`').setFooter({
              text: i18n.get(lang, "setup.setup_336")
            })]
          });
        }
      } catch (err) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_337") + err.message + '`')]
        });
      }
    }
    return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setup.setup_338"))]
    });
  }
};