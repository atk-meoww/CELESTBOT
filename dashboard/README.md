# 🎛️ Khánh Linh Dashboard — Setup Guide

## Cấu hình Discord Developer Portal

1. Vào https://discord.com/developers/applications
2. Chọn app của bạn → **OAuth2 → General**
3. Thêm **Redirect URI**: `http://localhost:3000/auth/callback`
4. Copy **Client Secret** → paste vào `.env`

## Cập nhật `.env`

```env
TOKEN=your_bot_token
CLIENT_ID=your_client_id        # Application ID
CLIENT_SECRET=your_client_secret  # OAuth2 Secret
OWNER_ID=your_discord_user_id

SESSION_SECRET=any-random-long-string-here
DASHBOARD_PORT=3000
DASHBOARD_CALLBACK_URL=http://localhost:3000/auth/callback
```

## Khởi động

```bash
# Chạy bot + dashboard cùng lúc
node src/index.js

# Sau đó mở trình duyệt:
# http://localhost:3000
```

## Tính năng Dashboard

| Tab | Chức năng |
|-----|-----------|
| ⚙️ Cài Đặt | Prefix, kênh log, welcome, automod, badwords |
| 🛡️ Moderation | Xem modlog, gỡ warn, filter theo action |
| 🎫 Tickets | Xem tất cả ticket, lọc theo status |
| 💰 Economy | Bảng xếp hạng, thêm/trừ/reset tiền |
| ⭐ XP Board | Bảng xếp hạng level với progress bar |
| 👥 Members | Tìm kiếm member theo tên/ID |
| 🤖 Auto-Reply | Thêm/xóa autoresponder từ web |
| 🎉 Giveaway | Xem danh sách, reroll winner |
| 💡 Đề Xuất | Duyệt/từ chối suggestions |
| 🚫 Blacklist | Thêm/gỡ blacklist |
| 📢 Thông Báo | Gửi announce với embed preview |

## Lưu ý

- Dashboard yêu cầu đăng nhập Discord OAuth2
- Chỉ hiển thị server mà bạn có quyền **Manage Server** và bot đã join
- Live stats (ping, uptime, members) cập nhật mỗi 5 giây qua Socket.io
- Nếu deploy production: đổi `DASHBOARD_CALLBACK_URL` sang domain thật
