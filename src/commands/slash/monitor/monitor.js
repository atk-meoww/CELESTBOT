'use strict';
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const SystemMonitor = require('../../../models/SystemMonitor');
const os = require('os');
const { getCpuUsage, pingMinecraftServer } = require('../../../utils/radarService');

module.exports = {
  name: 'monitor',
  category: 'Monitor',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('monitor')
    .setDescription('Hệ thống Radar giám sát chống DDoS và theo dõi sức khỏe Máy chủ')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub => 
      sub.setName('setup')
        .setDescription('Cấu hình trạm Radar giám sát')
        .addStringOption(opt => opt.setName('mc_ip').setDescription('IP của Server Minecraft (Kèm port nếu có)').setRequired(true))
        .addChannelOption(opt => opt.setName('log_channel').setDescription('Kênh nhận thông báo báo động').setRequired(true))
        .addIntegerOption(opt => opt.setName('ping_threshold').setDescription('Ngưỡng Ping Bot (ms) báo động (Mặc định: 200)').setRequired(false))
    )
    .addSubcommand(sub =>
      sub.setName('status')
        .setDescription('Xem trạng thái hệ thống ngay lập tức')
    )
    .addSubcommand(sub =>
      sub.setName('stop')
        .setDescription('Tạm dừng gửi báo động')
    ),

  async execute(interaction, args, client) {
    const isSlash = interaction.isChatInputCommand?.() ?? false;
    if (!isSlash) return;

    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'setup') {
      const mcIp = interaction.options.getString('mc_ip');
      const channel = interaction.options.getChannel('log_channel');
      const pingThreshold = interaction.options.getInteger('ping_threshold') || 200;

      await interaction.deferReply();

      const [monitor, created] = await SystemMonitor.findOrCreate({
        where: { guildId },
        defaults: { mcIp, alertChannelId: channel.id, pingThreshold }
      });

      if (!created) {
        monitor.mcIp = mcIp;
        monitor.alertChannelId = channel.id;
        monitor.pingThreshold = pingThreshold;
        await monitor.save();
      }

      const embed = new EmbedBuilder()
        .setColor('#00D26A')
        .setTitle('✅ Cài đặt Radar Thành Công')
        .addFields(
          { name: 'IP Minecraft', value: mcIp, inline: true },
          { name: 'Kênh Báo Động', value: `<#${channel.id}>`, inline: true },
          { name: 'Ngưỡng Ping Bot', value: `${pingThreshold}ms`, inline: true }
        )
        .setDescription('Radar đã được kích hoạt. Nó sẽ tự động quét mỗi phút và hú còi nếu phát hiện DDoS hoặc Server sập!')
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' });

      return interaction.editReply({ embeds: [embed] });
    }

    if (sub === 'status') {
      await interaction.deferReply();
      const monitor = await SystemMonitor.findOne({ where: { guildId } });
      const mcIp = monitor?.mcIp || 'Không rõ';

      const cpuUsage = getCpuUsage();
      const freeRam = os.freemem() / (1024 * 1024 * 1024);
      const totalRam = os.totalmem() / (1024 * 1024 * 1024);
      const ramUsagePct = ((totalRam - freeRam) / totalRam) * 100;
      const wsPing = client.ws.ping;

      let mcData = { online: false };
      if (mcIp !== 'Không rõ') {
        mcData = await pingMinecraftServer(mcIp);
      }

      const embed = new EmbedBuilder()
        .setColor('#7B2FBE')
        .setTitle('📊 BẢNG ĐIỀU KHIỂN RADAR')
        .addFields(
          { name: '🖥️ CPU VPS', value: `${cpuUsage.toFixed(1)}% / 100%`, inline: true },
          { name: '💽 RAM VPS', value: `${(totalRam - freeRam).toFixed(1)}GB / ${totalRam.toFixed(1)}GB (${ramUsagePct.toFixed(1)}%)`, inline: true },
          { name: '📡 Discord Ping', value: `${wsPing}ms`, inline: true },
          { name: '⛏️ Minecraft IP', value: mcIp, inline: false },
          { name: '🎮 Trạng thái MC', value: mcData.online ? `🟢 Online (${mcData.players?.online || 0} players)` : '🔴 Offline', inline: true }
        )
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });
    }

    if (sub === 'stop') {
      await interaction.deferReply();
      const monitor = await SystemMonitor.findOne({ where: { guildId } });
      if (!monitor) return interaction.editReply('❌ Bạn chưa cấu hình Radar. Dùng lệnh `/monitor setup` trước.');
      
      monitor.alertChannelId = '';
      await monitor.save();
      
      return interaction.editReply('✅ Đã tắt hệ thống báo động cho máy chủ này.');
    }
  }
};
