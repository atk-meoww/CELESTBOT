'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const Debt = require('../../../models/Debt');
const {
  getMember,
  formatDuration
} = require('../../../handlers/utils');
const {
  parseDuration
} = require('../../../utils/parseDuration');
module.exports = {
  name: 'debt',
  aliases: ['no', 'congno'],
  description: 'debt.debt_806',
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('debt').setDescription('Hệ thống quản lý công nợ').addSubcommand(s => s.setName('add').setDescription('Ghi nhận khoản nợ').addUserOption(o => o.setName('debtor').setDescription('Người nợ').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Số tiền').setRequired(true).setMinValue(1)).addStringOption(o => o.setName('description').setDescription('Mô tả khoản nợ')).addStringOption(o => o.setName('due').setDescription('Thời hạn trả (vd: 7d)'))).addSubcommand(s => s.setName('list').setDescription('Danh sách nợ của bạn')).addSubcommand(s => s.setName('paid').setDescription('Đánh dấu đã trả').addIntegerOption(o => o.setName('id').setDescription('ID khoản nợ').setRequired(true))).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guild.id;
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : args[0];
    if (!sub || sub === 'list') {
      const debts = await Debt.findAll({
        where: {
          guildId,
          status: 'UNPAID',
          debtorId: user.id
        },
        order: [['createdAt', 'DESC']],
        limit: 20
      });
      const credits = await Debt.findAll({
        where: {
          guildId,
          status: 'UNPAID',
          creditorId: user.id
        },
        order: [['createdAt', 'DESC']],
        limit: 20
      });
      const debtText = debts.length ? debts.map(d => `**#${d.id}** — **${d.amount.toLocaleString()}** 🪙 → <@${d.creditorId}>\n📝 ${d.description || 'N/A'}${d.dueDate ? i18n.get(lang, "debt.debt_816", {
        param0: Math.floor(new Date(d.dueDate).getTime() / 1000)
      }) : ''}`).join('\n\n') : i18n.get(lang, "debt.debt_817");
      const creditText = credits.length ? credits.map(d => `**#${d.id}** — **${d.amount.toLocaleString()}** 🪙 ← <@${d.debtorId}>\n📝 ${d.description || 'N/A'}`).join('\n\n') : i18n.get(lang, "debt.debt_818");
      const embed = new EmbedBuilder().setColor('#5352ed').setTitle(i18n.get(lang, "debt.debt_819")).addFields({
        name: i18n.get(lang, "debt.debt_820"),
        value: debtText.slice(0, 1000),
        inline: false
      }, {
        name: i18n.get(lang, "debt.debt_821"),
        value: creditText.slice(0, 1000),
        inline: false
      }).setFooter({
        text: i18n.get(lang, "debt.debt_822")
      }).setTimestamp();
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed]
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'add') {
      let debtorUser, amount, description, dueStr;
      if (isSlash) {
        debtorUser = interactionOrMessage.options.getUser('debtor');
        amount = interactionOrMessage.options.getInteger('amount');
        description = interactionOrMessage.options.getString('description') || '';
        dueStr = interactionOrMessage.options.getString('due');
      } else {
        if (!args[1] || !args[2]) return interactionOrMessage.reply(i18n.get(lang, "debt.debt_823"));
        const m = await getMember(interactionOrMessage.guild, args[1]);
        debtorUser = m?.user;
        amount = parseInt(args[2]);
        description = args.slice(3).join(' ');
        dueStr = null;
      }
      if (!debtorUser || debtorUser.bot) return interactionOrMessage.reply({
        content: i18n.get(lang, "debt.debt_824"),
        flags: 64
      });
      let dueDate = null;
      if (dueStr) {
        try {
          dueDate = new Date(Date.now() + parseDuration(dueStr));
        } catch {}
      }
      const doc = await Debt.create({
        guildId,
        creditorId: user.id,
        debtorId: debtorUser.id,
        amount,
        description,
        status: 'UNPAID',
        dueDate
      });
      const embed = new EmbedBuilder().setColor('#5352ed').setTitle(i18n.get(lang, "debt.debt_825")).addFields({
        name: i18n.get(lang, "debt.debt_826"),
        value: user.tag,
        inline: true
      }, {
        name: i18n.get(lang, "debt.debt_827"),
        value: debtorUser.tag,
        inline: true
      }, {
        name: i18n.get(lang, "debt.debt_828"),
        value: `**${amount.toLocaleString()}** 🪙`,
        inline: true
      }, {
        name: i18n.get(lang, "debt.debt_829"),
        value: description || 'N/A',
        inline: false
      }, ...(dueDate ? [{
        name: i18n.get(lang, "debt.debt_830"),
        value: `<t:${Math.floor(dueDate.getTime() / 1000)}:R>`,
        inline: true
      }] : []), {
        name: '🔢 ID',
        value: `#${doc.id}`,
        inline: true
      }).setFooter({
        text: i18n.get(lang, "debt.debt_831")
      }).setTimestamp();
      debtorUser.send({
        embeds: [new EmbedBuilder().setColor('#FF4757').setTitle(i18n.get(lang, "debt.debt_832")).addFields({
          name: '💰',
          value: `${amount.toLocaleString()} 🪙`,
          inline: true
        }, {
          name: i18n.get(lang, "debt.debt_833"),
          value: user.tag,
          inline: true
        }, {
          name: '📝',
          value: description || 'N/A'
        }).setFooter({
          text: i18n.get(lang, "debt.debt_834")
        }).setTimestamp()]
      }).catch(() => {});
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed]
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'paid') {
      const id = isSlash ? interactionOrMessage.options.getInteger('id') : parseInt(args[1]);
      const debt = await Debt.findOne({
        where: {
          id,
          guildId,
          creditorId: user.id,
          status: 'UNPAID'
        }
      });
      if (!debt) return interactionOrMessage.reply({
        content: i18n.get(lang, "debt.debt_835"),
        flags: 64
      });
      await debt.update({
        status: 'PAID'
      });
      const embed = new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "debt.debt_836")).addFields({
        name: i18n.get(lang, "debt.debt_837"),
        value: `${debt.amount.toLocaleString()} 🪙`,
        inline: true
      }, {
        name: i18n.get(lang, "debt.debt_838"),
        value: `<@${debt.debtorId}>`,
        inline: true
      }).setFooter({
        text: i18n.get(lang, "debt.debt_839")
      }).setTimestamp();
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed]
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
  }
};