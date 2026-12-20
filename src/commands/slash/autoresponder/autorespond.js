'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const Autoresponder = require('../../../models/Autoresponder');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'autorespond',
  aliases: ['ar', 'autoresponse', 'autoreply'],
  description: 'autorespond.autorespond_479',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('autorespond').setDescription('Thêm quy tắc tự động trả lời theo từ khoá').addSubcommand(s => s.setName('set').setDescription('Thêm hoặc cập nhật rule tự động phản hồi').addStringOption(o => o.setName('trigger').setDescription('Trigger text').setRequired(true)).addStringOption(o => o.setName('response').setDescription('Nội dung phản hồi').setRequired(true))).addSubcommand(s => s.setName('remove').setDescription('Xóa một rule tự động phản hồi').addStringOption(o => o.setName('trigger').setDescription('Trigger cần xóa').setRequired(true))).addSubcommand(s => s.setName('list').setDescription('Xem danh sách tất cả rule hiện tại')).addSubcommand(s => s.setName('info').setDescription('Xem chi tiết đầy đủ của một rule').addStringOption(o => o.setName('trigger').setDescription('Trigger cần xem').setRequired(true))).addSubcommand(s => s.setName('edit').setDescription('Chỉnh sửa field của rule có sẵn').addStringOption(o => o.setName('trigger').setDescription('Trigger hiện tại').setRequired(true)).addStringOption(o => o.setName('new_trigger').setDescription('Trigger mới (bỏ trống nếu không đổi)').setRequired(false)).addStringOption(o => o.setName('new_response').setDescription('Response mới (bỏ trống nếu không đổi)').setRequired(false))).addSubcommand(s => s.setName('toggle').setDescription('Bật/tắt toàn bộ hệ thống hoặc một rule cụ thể').addStringOption(o => o.setName('trigger').setDescription('Trigger cần toggle (bỏ trống = toggle toàn bộ)').setRequired(false))).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guild.id;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions.has('ManageMessages')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_494")).setFooter({
          text: i18n.get(lang, "autorespond.autorespond_495")
        })],
        flags: 64
      });
    }
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || 'list').toLowerCase();
    if (sub === 'set' || sub === 'add') {
      const trigger = isSlash ? interactionOrMessage.options.getString('trigger') : args[1];
      const response = isSlash ? interactionOrMessage.options.getString('response') : args.slice(2).join(' ');
      if (!trigger || !response) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_496"))]
      });
      const [record, created] = await Autoresponder.findOrCreate({
        where: {
          guildId,
          trigger: trigger.toLowerCase()
        },
        defaults: {
          response,
          createdBy: actor.id
        }
      });
      if (!created) {
        await record.update({
          response
        });
      }
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(created ? i18n.get(lang, "autorespond.autorespond_497") : i18n.get(lang, "autorespond.autorespond_498")).addFields({
        name: '🔤 Trigger',
        value: '`' + trigger.toLowerCase() + '`',
        inline: true
      }, {
        name: i18n.get(lang, "autorespond.autorespond_499"),
        value: response.substring(0, 200),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "autorespond.autorespond_500")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'remove' || sub === 'delete') {
      const trigger = isSlash ? interactionOrMessage.options.getString('trigger') : args[1];
      if (!trigger) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_501"))]
      });
      const deleted = await Autoresponder.destroy({
        where: {
          guildId,
          trigger: trigger.toLowerCase()
        }
      });
      if (!deleted) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription('❌ Trigger `' + trigger + i18n.get(lang, "autorespond.autorespond_502"))]
      });
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "autorespond.autorespond_503") + trigger + '`!').setFooter({
          text: i18n.get(lang, "autorespond.autorespond_504")
        })]
      });
    }
    if (sub === 'list') {
      const list = await Autoresponder.findAll({
        where: {
          guildId
        },
        limit: 25
      });
      if (!list.length) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x7B2FBE).setDescription(i18n.get(lang, "autorespond.autorespond_505")).setFooter({
          text: i18n.get(lang, "autorespond.autorespond_506")
        })]
      });
      const disabled = client._arDisabled?.get(guildId);
      const statusText = disabled ? i18n.get(lang, "autorespond.autorespond_507") : i18n.get(lang, "autorespond.autorespond_508");
      const lines = list.map((r, i) => '**' + (i + 1) + '.** `' + r.trigger + '` → ' + r.response.substring(0, 60));
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "autorespond.autorespond_509")).setDescription(statusText + '\n\n' + lines.join('\n')).setFooter({
          text: list.length + i18n.get(lang, "autorespond.autorespond_510")
        }).setTimestamp()]
      });
    }
    if (sub === 'info') {
      const trigger = isSlash ? interactionOrMessage.options.getString('trigger') : args[1];
      if (!trigger) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_511"))]
      });
      const record = await Autoresponder.findOne({
        where: {
          guildId,
          trigger: trigger.toLowerCase()
        }
      });
      if (!record) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription('❌ Trigger `' + trigger + i18n.get(lang, "autorespond.autorespond_512"))]
      });
      const createdBy = record.createdBy ? await client.users.fetch(record.createdBy).catch(() => null) : null;
      const embed = new EmbedBuilder().setColor(0x3498DB).setTitle(i18n.get(lang, "autorespond.autorespond_513")).addFields({
        name: '🔤 Trigger',
        value: '`' + record.trigger + '`',
        inline: true
      }, {
        name: i18n.get(lang, "autorespond.autorespond_514"),
        value: createdBy ? createdBy.toString() : '`' + (record.createdBy || 'N/A') + '`',
        inline: true
      }, {
        name: i18n.get(lang, "autorespond.autorespond_515"),
        value: record.createdAt ? '<t:' + Math.floor(new Date(record.createdAt).getTime() / 1000) + ':f>' : 'N/A',
        inline: true
      }, {
        name: i18n.get(lang, "autorespond.autorespond_516"),
        value: record.response.substring(0, 1024),
        inline: false
      }).setFooter({
        text: i18n.get(lang, "autorespond.autorespond_517")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'edit') {
      const trigger = isSlash ? interactionOrMessage.options.getString('trigger') : args[1];
      if (!trigger) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_518"))]
      });
      const record = await Autoresponder.findOne({
        where: {
          guildId,
          trigger: trigger.toLowerCase()
        }
      });
      if (!record) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription('❌ Trigger `' + trigger + i18n.get(lang, "autorespond.autorespond_519"))]
      });
      const newTrigger = isSlash ? interactionOrMessage.options.getString('new_trigger') : null;
      const newResponse = isSlash ? interactionOrMessage.options.getString('new_response') : args.slice(2).join(' ') || null;
      const updates = {};
      if (newTrigger) updates.trigger = newTrigger.toLowerCase();
      if (newResponse) updates.response = newResponse;
      if (Object.keys(updates).length === 0) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_520"))]
        });
      }
      await record.update(updates);
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "autorespond.autorespond_521")).setDescription('Trigger `' + trigger + i18n.get(lang, "autorespond.autorespond_522")).setFooter({
        text: i18n.get(lang, "autorespond.autorespond_523")
      }).setTimestamp();
      if (newTrigger) embed.addFields({
        name: i18n.get(lang, "autorespond.autorespond_524"),
        value: '`' + newTrigger + '`',
        inline: true
      });
      if (newResponse) embed.addFields({
        name: i18n.get(lang, "autorespond.autorespond_525"),
        value: newResponse.substring(0, 200),
        inline: true
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'toggle') {
      if (!client._arDisabled) client._arDisabled = new Map();
      const trigger = isSlash ? interactionOrMessage.options.getString('trigger') : args[1];
      if (!trigger) {
        const current = client._arDisabled.get(guildId) || false;
        client._arDisabled.set(guildId, !current);
        const status = !current ? i18n.get(lang, "autorespond.autorespond_526") : i18n.get(lang, "autorespond.autorespond_527");
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(!current ? 0xFF4757 : 0x00D26A).setDescription(i18n.get(lang, "autorespond.autorespond_528") + status).setFooter({
            text: i18n.get(lang, "autorespond.autorespond_529")
          })]
        });
      } else {
        const key = guildId + ':' + trigger.toLowerCase();
        if (!client._arRuleDisabled) client._arRuleDisabled = new Set();
        const wasDisabled = client._arRuleDisabled.has(key);
        if (wasDisabled) client._arRuleDisabled.delete(key);else client._arRuleDisabled.add(key);
        const status = wasDisabled ? i18n.get(lang, "autorespond.autorespond_530") : i18n.get(lang, "autorespond.autorespond_531");
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(wasDisabled ? 0x00D26A : 0xFF4757).setDescription('Rule `' + trigger + i18n.get(lang, "autorespond.autorespond_532") + status).setFooter({
            text: i18n.get(lang, "autorespond.autorespond_533")
          })]
        });
      }
    }
    return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "autorespond.autorespond_534"))]
    });
  }
};