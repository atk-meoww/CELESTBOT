'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const dns = require('dns').promises;
const whois = require('whois-json');
module.exports = {
  name: 'dns',
  aliases: ['dns', 'whois', 'dnswhois'],
  description: 'dns.dns_40',
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('dns').setDescription('Tra cứu DNS & WHOIS').addSubcommand(sub => sub.setName('whois').setDescription('Tra cứu thông tin WHOIS / Domain Info').addStringOption(o => o.setName('domain').setDescription('Domain cần tra cứu (VD: google.com)').setRequired(true))).addSubcommand(sub => sub.setName('lookup').setDescription('Tra cứu DNS records (A, AAAA, MX, NS, TXT...)').addStringOption(o => o.setName('domain').setDescription('Domain cần tra cứu (VD: google.com)').setRequired(true))),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let subcommand, domain;
    if (isSlash) {
      subcommand = interactionOrMessage.options.getSubcommand();
      domain = interactionOrMessage.options.getString('domain');
    } else {
      subcommand = args[0]?.toLowerCase() || 'whois';
      domain = args.slice(1).join(' ') || args[0];
      if (!['whois', 'lookup'].includes(subcommand)) {
        domain = args.join(' ');
        subcommand = 'whois';
      }
    }
    if (!domain) {
      const embed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "dns.dns_46")).setFooter({
        text: i18n.get(lang, "dns.dns_47")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
    const loadEmbed = new EmbedBuilder().setColor(0x7B2FBE).setDescription(i18n.get(lang, "dns.dns_48", {
      param0: domain
    }));
    let msg;
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [loadEmbed]
      });
    } else {
      msg = await interactionOrMessage.reply({
        embeds: [loadEmbed]
      });
    }
    try {
      if (subcommand === 'whois') {
        await this._handleWhois(interactionOrMessage, msg, isSlash, domain, author);
      } else {
        await this._handleLookup(interactionOrMessage, msg, isSlash, domain, author);
      }
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "dns.dns_49", {
        param0: err.message
      })).setFooter({
        text: i18n.get(lang, "dns.dns_50")
      });
      if (isSlash) await interactionOrMessage.editReply({
        embeds: [errEmbed]
      });else await msg.edit({
        embeds: [errEmbed]
      });
    }
  },
  async _handleWhois(interaction, msg, isSlash, domain, author) {
    const result = await whois(domain);
    const fields = [];
    const add = (name, value) => {
      if (value && value !== 'N/A') fields.push({
        name,
        value: String(value).substring(0, 1024),
        inline: true
      });
    };
    add('📛 Domain', domain);
    add('🏢 Registrar', result.registrar || result.Registrar);
    add(i18n.get(lang, "dns.dns_51"), result.creationDate || result.createdDate || result['Creation Date']);
    add(i18n.get(lang, "dns.dns_52"), result.registrarRegistrationExpirationDate || result.expirationDate || result['Expiration Date']);
    add(i18n.get(lang, "dns.dns_53"), result.updatedDate || result['Updated Date']);
    add('🌐 Status', Array.isArray(result.domainStatus) ? result.domainStatus.slice(0, 3).join('\n') : result.domainStatus || result.status);
    const nameServers = result.nameServer || result.nameServers || result['Name Server'];
    if (nameServers) {
      const ns = Array.isArray(nameServers) ? nameServers.slice(0, 5).join('\n') : nameServers;
      add('📡 Name Servers', ns);
    }
    add('🏠 Registrant', result.registrantOrganization || result['Registrant Organization']);
    add('🌍 Country', result.registrantCountry || result['Registrant Country']);
    if (fields.length === 0) {
      fields.push({
        name: i18n.get(lang, "dns.dns_54"),
        value: i18n.get(lang, "dns.dns_55"),
        inline: false
      });
    }
    const embed = new EmbedBuilder().setColor(0x3498DB).setTitle(`🔍 WHOIS — ${domain}`).addFields(fields).setFooter({
      text: i18n.get(lang, "dns.dns_56", {
        param0: author.username
      }),
      iconURL: author.displayAvatarURL()
    }).setTimestamp();
    if (isSlash) await interaction.editReply({
      embeds: [embed]
    });else await msg.edit({
      embeds: [embed]
    });
  },
  async _handleLookup(interaction, msg, isSlash, domain, author) {
    const results = {};
    try {
      results.A = await dns.resolve4(domain);
    } catch {}
    try {
      results.AAAA = await dns.resolve6(domain);
    } catch {}
    try {
      results.MX = (await dns.resolveMx(domain)).sort((a, b) => a.priority - b.priority);
    } catch {}
    try {
      results.NS = await dns.resolveNs(domain);
    } catch {}
    try {
      results.TXT = (await dns.resolveTxt(domain)).map(t => t.join(''));
    } catch {}
    try {
      results.CNAME = await dns.resolveCname(domain);
    } catch {}
    const fields = [];
    if (results.A?.length) fields.push({
      name: '📍 A (IPv4)',
      value: '```\n' + results.A.join('\n') + '\n```',
      inline: true
    });
    if (results.AAAA?.length) fields.push({
      name: '📍 AAAA (IPv6)',
      value: '```\n' + results.AAAA.join('\n') + '\n```',
      inline: true
    });
    if (results.CNAME?.length) fields.push({
      name: '🔗 CNAME',
      value: '```\n' + results.CNAME.join('\n') + '\n```',
      inline: true
    });
    if (results.MX?.length) fields.push({
      name: '📧 MX (Mail)',
      value: '```\n' + results.MX.map(m => `[${m.priority}] ${m.exchange}`).join('\n') + '\n```',
      inline: false
    });
    if (results.NS?.length) fields.push({
      name: '📡 NS (Nameservers)',
      value: '```\n' + results.NS.join('\n') + '\n```',
      inline: true
    });
    if (results.TXT?.length) fields.push({
      name: '📝 TXT',
      value: '```\n' + results.TXT.slice(0, 3).join('\n').substring(0, 1024) + '\n```',
      inline: false
    });
    if (fields.length === 0) {
      fields.push({
        name: i18n.get(lang, "dns.dns_57"),
        value: i18n.get(lang, "dns.dns_58"),
        inline: false
      });
    }
    const embed = new EmbedBuilder().setColor(0x2ECC71).setTitle(`📡 DNS Lookup — ${domain}`).addFields(fields).setFooter({
      text: i18n.get(lang, "dns.dns_59", {
        param0: author.username
      }),
      iconURL: author.displayAvatarURL()
    }).setTimestamp();
    if (isSlash) await interaction.editReply({
      embeds: [embed]
    });else await msg.edit({
      embeds: [embed]
    });
  }
};