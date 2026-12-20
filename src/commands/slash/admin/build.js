const {
  EmbedBuilder,
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  name: 'build',
  enabled: true,
  description: 'Thiết lập hệ thống kênh cho Bot',
  category: 'Admin',
  usage: '/build hoặc !build',
  prefixSupport: true,
  data: new SlashCommandBuilder()
    .setName('build')
    .setDescription('Xây dựng hệ thống danh mục và kênh thông báo cho Bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  cooldown: 10,
  async execute(interactionOrMessage, args, client) {
    const isSlash = typeof interactionOrMessage.isCommand === 'function' && interactionOrMessage.isCommand();
    const guild = interactionOrMessage.guild;

    if (!interactionOrMessage.member.permissions.has(PermissionFlagsBits.Administrator)) {
      const msg = '❌ Bạn cần quyền **Administrator** để sử dụng lệnh này.';
      if (isSlash) return interactionOrMessage.reply({ content: msg, ephemeral: true });
      return interactionOrMessage.reply(msg);
    }

    if (isSlash) await interactionOrMessage.deferReply();
    else await interactionOrMessage.channel.send('⏳ Đang khởi tạo hệ thống...');

    try {
      const category = await guild.channels.create({
        name: '🤖 BẢNG ĐIỀU KHIỂN BOT',
        type: ChannelType.GuildCategory,
        permissionOverwrites: [
          {
            id: guild.roles.everyone.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: client.user.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles],
          }
        ],
      });

      const updatesChannel = await guild.channels.create({
        name: 'bot-updates',
        type: ChannelType.GuildText,
        parent: category.id,
      });

      const errorLogsChannel = await guild.channels.create({
        name: 'error-logs',
        type: ChannelType.GuildText,
        parent: category.id,
      });

      const statusChannel = await guild.channels.create({
        name: 'bot-status',
        type: ChannelType.GuildText,
        parent: category.id,
      });

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('✅ Thiết Lập Hệ Thống Hoàn Tất')
        .setDescription(`Bot đã tạo thành công danh mục bảo mật riêng:\n\n` +
          `**Danh mục:** \`🤖 BẢNG ĐIỀU KHIỂN BOT\`\n` +
          `**Các kênh:**\n` +
          `📢 ${updatesChannel} - Nơi nhận tin tức cập nhật\n` +
          `⚠️ ${errorLogsChannel} - Nơi gửi log lỗi hệ thống\n` +
          `📊 ${statusChannel} - Nơi báo cáo trạng thái Bot`)
        .setFooter({ text: 'Các kênh này mặc định chỉ Admin mới có thể nhìn thấy.' });

      if (isSlash) {
        await interactionOrMessage.editReply({ embeds: [embed] });
      } else {
        await interactionOrMessage.reply({ embeds: [embed] });
      }

    } catch (error) {
      console.error('Build command error:', error);
      const errMsg = '❌ Đã có lỗi xảy ra khi tạo hệ thống kênh. Vui lòng kiểm tra lại quyền của Bot (Bot cần quyền Manage Channels).';
      if (isSlash) await interactionOrMessage.editReply({ content: errMsg });
      else await interactionOrMessage.reply(errMsg);
    }
  }
};
