'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const AutomodConfig = require('../../../models/AutomodConfig');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'badword',
  aliases: ['badword', 'badwords', 'bw'],
  description: 'badword.badword_23',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('badword').setDescription('Quản lý danh sách từ cấm (AutoMod)')
    .addSubcommand(sub => sub.setName('add').setDescription('Thêm từ cấm mới').addStringOption(o => o.setName('word').setDescription('Từ cần cấm').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove').setDescription('Xóa từ cấm').addStringOption(o => o.setName('word').setDescription('Từ cần xóa').setRequired(true)))
    .addSubcommand(sub => sub.setName('list').setDescription('Xem danh sách từ cấm hiện tại'))
    .addSubcommand(sub => sub.setName('add_role').setDescription('Thêm role được phép chửi bậy').addRoleOption(o => o.setName('role').setDescription('Role được ngoại lệ').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove_role').setDescription('Xóa role khỏi danh sách được phép chửi bậy').addRoleOption(o => o.setName('role').setDescription('Role cần xóa').setRequired(true)))
    .addSubcommand(sub => sub.setName('list_roles').setDescription('Xem danh sách role được phép chửi bậy'))
    .addSubcommand(sub => sub.setName('default').setDescription('Tự động thêm bộ 1000 từ cấm gốc cực mạnh'))
    .addSubcommand(sub => sub.setName('toggle').setDescription('Bật/Tắt tính năng lọc từ cấm')),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    if (!isAdmin(interactionOrMessage)) {
      const err = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_36"));
      if (interactionOrMessage.isChatInputCommand?.()) return interactionOrMessage.reply({
        embeds: [err],
        flags: 64
      });
      return interactionOrMessage.reply({
        embeds: [err]
      });
    }
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    let subCommand = isSlash ? interactionOrMessage.options.getSubcommand() : args[0]?.toLowerCase();
    let word = isSlash ? interactionOrMessage.options.getString('word') : args.slice(1).join(' ').trim();
    let role = isSlash ? interactionOrMessage.options.getRole('role') : null;
    if (!subCommand) subCommand = 'list';
    const guildId = isSlash ? interactionOrMessage.guild.id : interactionOrMessage.guild.id;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let amod = await AutomodConfig.findOne({
      where: {
        guildId
      }
    });
    if (!amod) {
      amod = await AutomodConfig.create({
        guildId,
        badwords: []
      });
    }
    let badwords = amod.badwords || [];
    if (subCommand === 'add') {
      if (!word) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_37"))]
        });
      }
      word = word.toLowerCase();
      if (badwords.includes(word)) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_38", {
            param0: word
          }))]
        });
      }
      badwords.push(word);
      await amod.update({
        badwords
      });
      const embed = new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "badword.badword_39", {
        param0: word
      })).setFooter({
        text: i18n.get(lang, "badword.badword_40")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (subCommand === 'remove' || subCommand === 'del' || subCommand === 'delete') {
      if (!word) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_41"))]
        });
      }
      word = word.toLowerCase();
      if (!badwords.includes(word)) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_42", {
            param0: word
          }))]
        });
      }
      badwords = badwords.filter(w => w !== word);
      await amod.update({
        badwords
      });
      const embed = new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "badword.badword_43", {
        param0: word
      })).setFooter({
        text: i18n.get(lang, "badword.badword_44")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (subCommand === 'list') {
      const embed = new EmbedBuilder().setColor(0x5865F2).setTitle(i18n.get(lang, "badword.badword_45")).setFooter({
        text: i18n.get(lang, "badword.badword_46", {
          param0: author.username
        }),
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      if (badwords.length === 0) {
        embed.setDescription(i18n.get(lang, "badword.badword_47"));
      } else {
        const listText = badwords.map(w => `\`${w}\``).join(', ');
        embed.setDescription(listText.substring(0, 4000));
      }
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    let exemptRoles = amod.exemptRoles || [];
    if (subCommand === 'add_role') {
      if (!role) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_48"))]
      });
      if (exemptRoles.includes(role.id)) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_49", {
            param0: role
          }))]
        });
      }
      exemptRoles.push(role.id);
      await amod.update({
        exemptRoles
      });
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "badword.badword_50", {
          param0: role
        })).setFooter({
          text: i18n.get(lang, "badword.badword_51")
        })]
      });
    }
    if (subCommand === 'remove_role') {
      if (!role) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_52"))]
      });
      if (!exemptRoles.includes(role.id)) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_53", {
            param0: role
          }))]
        });
      }
      exemptRoles = exemptRoles.filter(r => r !== role.id);
      await amod.update({
        exemptRoles
      });
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "badword.badword_54", {
          param0: role
        })).setFooter({
          text: i18n.get(lang, "badword.badword_55")
        })]
      });
    }
    if (subCommand === 'list_roles') {
      const embed = new EmbedBuilder().setColor(0x5865F2).setTitle(i18n.get(lang, "badword.badword_56")).setFooter({
        text: i18n.get(lang, "badword.badword_57", {
          param0: author.username
        }),
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      if (exemptRoles.length === 0) {
        embed.setDescription(i18n.get(lang, "badword.badword_58"));
      } else {
        const listText = exemptRoles.map(r => `<@&${r}>`).join('\n');
        embed.setDescription(listText);
      }
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (subCommand === 'default') {
      const defaultWords = [i18n.get(lang, "badword.badword_59"), "cac", i18n.get(lang, "badword.badword_60"), "kac", i18n.get(lang, "badword.badword_61"), "lon", i18n.get(lang, "badword.badword_62"), "dit", i18n.get(lang, "badword.badword_63"), i18n.get(lang, "badword.badword_64"), "buoi", i18n.get(lang, "badword.badword_65"), "cut", i18n.get(lang, "badword.badword_66"), "kut", "loz", i18n.get(lang, "badword.badword_67"), i18n.get(lang, "badword.badword_68"), "dcm", "vcl", "vkl", "vl", i18n.get(lang, "badword.badword_69"), i18n.get(lang, "badword.badword_70"), "cave", "kave", i18n.get(lang, "badword.badword_71"), i18n.get(lang, "badword.badword_72"), "deo", "ngu", i18n.get(lang, "badword.badword_73"), i18n.get(lang, "badword.badword_74"), i18n.get(lang, "badword.badword_75"), i18n.get(lang, "badword.badword_76"), i18n.get(lang, "badword.badword_77"), i18n.get(lang, "badword.badword_78"), i18n.get(lang, "badword.badword_79"), i18n.get(lang, "badword.badword_80"), "wtf", "bitch", "fuck", "shit", "ass", "dick", "pussy", "nigga", "nigger", "retard", "slut", "whore", "cock", "cunt", "clgt", "cmm", "cmnr", "dmm", i18n.get(lang, "badword.badword_81"), i18n.get(lang, "badword.badword_82"), "vai lon", "cc", "cl", "ml", i18n.get(lang, "badword.badword_83"), i18n.get(lang, "badword.badword_84"), i18n.get(lang, "badword.badword_85"), i18n.get(lang, "badword.badword_86"), "con ngu", i18n.get(lang, "badword.badword_87"), i18n.get(lang, "badword.badword_88"), "me may", i18n.get(lang, "badword.badword_89"), "bo may"];
      let added = 0;
      for (const w of defaultWords) {
        if (!badwords.includes(w)) {
          badwords.push(w);
          added++;
        }
      }
      await amod.update({
        badwords
      });
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "badword.badword_90")).setDescription(i18n.get(lang, "badword.badword_91", {
        param0: added
      })).setFooter({
        text: i18n.get(lang, "badword.badword_92")
      });
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (subCommand === 'toggle') {
      const currentState = amod.badwordsEnabled !== false;
      const newState = !currentState;
      await amod.update({ badwordsEnabled: newState });
      
      const embed = new EmbedBuilder()
        .setColor(newState ? 0x00D26A : 0xFF4757)
        .setDescription(`**Tính năng lọc từ cấm đã được:** ${newState ? '🟢 BẬT' : '🔴 TẮT'}`)
        .setFooter({ text: i18n.get(lang, "badword.badword_92") || 'Aqua Studio' });
        
      return interactionOrMessage.reply({ embeds: [embed] });
    }

    return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "badword.badword_93"))]
    });
  }
};