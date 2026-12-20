'use strict';
const { EmbedBuilder } = require('discord.js');
const Debt = require('../../../models/Debt');
const { getMember } = require('../../../handlers/utils');
const { parseDuration } = require('../../../utils/parseDuration');

module.exports = {
  name: 'debt',
  aliases: ['no', 'congno', 'nợ'],
  description: '!debt [add|list|paid] — Quản lý công nợ',
  category: 'Utility',
  cooldown: 5,

  async execute(message, args, client) {
    const sub     = args[0]?.toLowerCase();
    const guildId = message.guild.id;

    if (!sub || sub === 'list' || sub === 'ds') {
      const debts   = await Debt.findAll({ where: { guildId, status: 'UNPAID', debtorId: message.author.id }, order: [['createdAt','DESC']], limit: 15 });
      const credits = await Debt.findAll({ where: { guildId, status: 'UNPAID', creditorId: message.author.id }, order: [['createdAt','DESC']], limit: 15 });

      const debtText   = debts.length   ? debts.map(d => `**#${d.id}** — **${d.amount.toLocaleString()}** 🪙 → <@${d.creditorId}>\n📝 ${d.description || 'N/A'}${d.dueDate ? ` | hạn <t:${Math.floor(new Date(d.dueDate).getTime()/1000)}:R>` : ''}`).join('\n\n') : '_Không có_';
      const creditText = credits.length ? credits.map(d => `**#${d.id}** — **${d.amount.toLocaleString()}** 🪙 ← <@${d.debtorId}>\n📝 ${d.description || 'N/A'}`).join('\n\n') : '_Không có_';

      return message.reply({ embeds: [new EmbedBuilder().setColor('#5352ed').setTitle('📊 Sổ Công Nợ')
        .addFields({ name: '😰 Tôi nợ', value: debtText.slice(0, 1000) }, { name: '🤑 Người nợ tôi', value: creditText.slice(0, 1000) })
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] });
    }

    if (sub === 'add' || sub === 'them') {
      if (!args[1] || !args[2]) return message.reply('❌ Cú pháp: `!debt add <@user> <tiền> [mô tả] [--due 7d]`');

      const targetMember = await getMember(message.guild, args[1]);
      if (!targetMember || targetMember.user.bot) return message.reply('❌ User không hợp lệ!');
      const amount = parseInt(args[2]);
      if (isNaN(amount) || amount < 1) return message.reply('❌ Số tiền phải là số nguyên dương!');

      let rest = args.slice(3);
      let dueDate = null;
      const dueIdx = rest.findIndex(a => a === '--due');
      if (dueIdx !== -1 && rest[dueIdx + 1]) {
        try { dueDate = new Date(Date.now() + parseDuration(rest[dueIdx + 1])); } catch {}
        rest = rest.filter((_, i) => i !== dueIdx && i !== dueIdx + 1);
      }
      const description = rest.join(' ');

      const doc = await Debt.create({ guildId, creditorId: message.author.id, debtorId: targetMember.id, amount, description, status: 'UNPAID', dueDate });

      targetMember.user.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('⚠️ Bạn có khoản nợ mới!').addFields({ name: '💰', value: `${amount.toLocaleString()} 🪙`, inline: true }, { name: '🤑 Chủ nợ', value: message.author.tag, inline: true }, { name: '📝', value: description || 'N/A' }).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] }).catch(() => {});

      return message.reply({ embeds: [new EmbedBuilder().setColor('#5352ed').setTitle('📝 Ghi Nhận Công Nợ')
        .addFields(
          { name: '🤑 Chủ nợ',   value: message.author.tag,       inline: true },
          { name: '😰 Người nợ', value: targetMember.user.tag,    inline: true },
          { name: '💰 Số tiền',  value: `**${amount.toLocaleString()}** 🪙`, inline: true },
          { name: '📝 Mô tả',    value: description || 'N/A',      inline: false },
          ...(dueDate ? [{ name: '📅 Hạn trả', value: `<t:${Math.floor(dueDate.getTime()/1000)}:R>`, inline: true }] : []),
          { name: '🔢 ID',       value: `#${doc.id}`,             inline: true }
        )
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] });
    }

    if (sub === 'paid' || sub === 'tra' || sub === 'trả') {
      const id   = parseInt(args[1]);
      if (!id) return message.reply('❌ Cú pháp: `!debt paid <ID>`');
      const debt = await Debt.findOne({ where: { id, guildId, creditorId: message.author.id, status: 'UNPAID' } });
      if (!debt) return message.reply('❌ Không tìm thấy khoản nợ (hoặc bạn không phải chủ nợ)!');
      await debt.update({ status: 'PAID' });
      return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setTitle('✅ Đã Đánh Dấu Trả')
        .addFields({ name: '💰 Số tiền', value: `${debt.amount.toLocaleString()} 🪙`, inline: true }, { name: '😰 Người nợ', value: `<@${debt.debtorId}>`, inline: true })
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] });
    }

    message.reply('❌ Sub-command không hợp lệ! Dùng: `!debt list`, `!debt add`, `!debt paid`');
  }
};
