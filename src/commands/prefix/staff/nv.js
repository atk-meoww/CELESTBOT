'use strict';
const { EmbedBuilder } = require('discord.js');
const { isAdmin } = require('../../../handlers/utils');

const NV_CONTENT = `# Đơn ứng tuyển police
**\`Yêu cầu: \`**
> - Online: 2-3h trong server
> - Tuổi: trên 15 tuổi 
> - Thiết bị: Pc-Laptop (không nhận đi net)
> - Biết check hack/client ghost
> - Biết check và support member
> - Nói không với abuse/lạm quyền
> - Nói không với sử dụng cheat
> - Nói chuyện đàng hoàng với member 
> Uy tín: 100% khi bạn đã và đang làm ở server nào đó
# Đơn ứng tuyển helper
**\`Yêu cầu: \`**
> - Online: 2-3h trong server
> - Tuổi: trên 15 tuổi  
> - Thiết bị: Pc-Laptop (không nhận đi net) 
> - Biết check hack/client ghost 
> - Biết check và support member
> - Nói không với abuse/lạm quyền 
> - Nói không với sử dụng cheat 
> - Nói có với member - lễ phép và trung thật với staff  
> - Nói chuyện đàng hoàng với member 
> Uy tín: 100% khi bạn đã và đang làm ở server nào đó 
# Không đủ điều kiện tự next 
# Lưu ý ABUSE = LEAK CCCD 
# Ứng tuyển <#1528276876693606401>
# Hãy gửi mặt trước của CCCD (che 3 số bất kỳ nhưng phải rõ mặt). Đồng thời mở cam chụp thêm 1 tấm mặt của bạn hiện tại để xác nhận đúng là CCCD của bạn! 🛡️`;

module.exports = {
  name: 'nv',
  aliases: ['tuyennv', 'apply', 'recruitment'],
  description: '!nv — Đăng đơn ứng tuyển nhân viên (Admin)',
  category: 'Staff',
  cooldown: 5,

  async execute(message, args, client) {
    if (!isAdmin(message.author.id) && !message.member.permissions.has('Administrator'))
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Chỉ **Admin/Owner** mới dùng được!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    await message.channel.send({ content: NV_CONTENT });
    await message.delete().catch(() => {});
  }
};
