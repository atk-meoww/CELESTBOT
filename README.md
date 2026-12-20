<div align="center">
  <img src="assets/logo.png" alt="Khánh Linh Bot Logo" width="200" />
  <h1>🌟 Khánh Linh - All-in-One Discord Bot</h1>
  <p><strong>Hệ sinh thái Bot Discord Đa Năng mạnh mẽ nhất dành cho Server Minecraft CelestSMP & Cộng Đồng Aqua Studio</strong></p>
</div>

---

## 📌 Về Dự Án Này
**Khánh Linh All-in-One** không chỉ là một con Bot bình thường. Đây là một **Hệ Sinh Thái (Cluster)** bao gồm 8 Bot Discord hoạt động song song trên cùng một tiến trình Node.js duy nhất. Mỗi Bot đảm nhận một vai trò chuyên biệt, tạo ra trải nghiệm mượt mà, chuyên nghiệp và không bị quá tải cho người dùng.

Dự án được tối ưu hóa đặc biệt cho cộng đồng **Aqua Studio** và máy chủ Minecraft **CelestSMP**.

---

## 🤖 Hệ Thống Cluster (8 Bot Trong 1)

Thay vì chạy 8 Source Code riêng biệt, hệ thống sử dụng kiến trúc **Command Routing** và **Client Clustering** để vận hành toàn bộ mạng lưới:

- 👮 **Bot 1 (Main/Mod):** Xử lý kiểm duyệt (AutoMod), Cảnh cáo, Quản lý thành viên và Welcome/Leave.
- 🎰 **Bot 2 (Economy):** Hệ thống tiền tệ nội bộ, Game cá cược, Tài xỉu, Blackjack và Bảng xếp hạng.
- 🌍 **Bot 3 (Celest MC):** Cập nhật trạng thái máy chủ CelestSMP (Online/Ping), xem IP, liên kết tài khoản Game.
- 🎭 **Bot 4 (Fun/Social):** Các lệnh giải trí, meme, hệ thống Profile, Kết hôn, Tương tác xã hội.
- 🛡️ **Bot 5 (HR/Staff):** Hỗ trợ đội ngũ Staff, Ghi nhận lịch sử làm việc, Promote/Demote nhân sự.
- 🎵 **Bot 6 (Music):** Phát nhạc từ YouTube/Spotify/SoundCloud, chất lượng cao (24/7 Voice).
- 🛒 **Bot 7 (AI & Auto-Shop):** Cửa hàng nạp thẻ tự động, Duyệt đơn Bank, Chat AI Groq/Gemini, kết nối Pterodactyl Panel để phát đồ tự động.
- 🎫 **Bot 8 (Ticket):** Tạo và quản lý khiếu nại/hỗ trợ người chơi, lưu trữ Transcript tự động.

---

## 🚀 Các Tính Năng Nổi Bật

### 🌐 Đồng Bộ Hoàn Toàn (Shared SQLite/Sequelize DB)
- Mọi thông tin Tiền tệ (Economy), Level, Blacklist, Cấu hình Guild đều được lưu chung vào một CSDL SQLite (`database.sqlite`).
- Người chơi cày tiền ở Bot 1, có thể mang qua Bot 7 để mua Rank/Item ngay lập tức!

### 🛒 Tự Động Hóa Shop & Nạp Thẻ (Bot 7)
- **Nạp Thẻ / Bank:** Tự động tạo Bill gửi vào Kênh Duyệt. Staff chỉ cần bấm nút `✅ Duyệt` là tiền được cộng cho User.
- **Auto-Buy:** Người dùng mua vật phẩm bằng lệnh `/buy`. Bot sẽ gọi API đến Pterodactyl Panel để gõ lệnh trao đồ thẳng vào Server Minecraft.

### 🧠 Trí Tuệ Nhân Tạo (AI)
- Tích hợp sức mạnh của **Groq (Llama 3)** và **Google Gemini**.
- Kênh Chat AI riêng biệt: Chỉ cần gửi tin nhắn, Bot 7 sẽ tự động trả lời như ChatGPT cực kỳ mượt mà.

### 🛡️ Kiểm Duyệt Thông Minh (AutoMod)
- Quét link lậu, từ ngữ chửi thề, spam chữ, spam Emoji.
- Tự động Mute nếu ping Admin trái phép (Anti-Ping Admin).
- Chức năng Bẫy Kênh (Trap Channel) tự động ban những kẻ lạ mặt mò vào.

---

## 🛠️ Hướng Dẫn Cài Đặt & Triển Khai

### 1. Chuẩn Bị
- Node.js bản **v20.x** trở lên.
- Đổi tên file `.env.example` (nếu có) thành `.env` và điền đầy đủ các Token Bot, API Keys, Channel IDs.

### 2. Chạy Bằng Node.js Cơ Bản
```bash
# Cài đặt các thư viện cần thiết
npm install

# Đẩy lệnh Slash Commands lên Discord
npm run deploy

# Khởi chạy toàn bộ hệ thống
npm start
```

### 3. Chạy Bằng Docker (Khuyên Dùng Trên VPS)
Hệ thống đã được tích hợp sẵn `Dockerfile` tối ưu hóa, kèm theo các thư viện C++ (Cairo, FFmpeg, Python) để Bot Music và tính năng tạo ảnh hoạt động mượt mà.

```bash
# Build và chạy ngầm (Detached)
docker-compose up -d --build

# Xem Logs trực tiếp
docker-compose logs -f
```

---

## 📝 Giấy Phép
Dự án được bảo hộ bởi giấy phép **MIT License**. Thuộc bản quyền sở hữu của **Aqua Studio / Khánh Linh (2026)**. Chi tiết vui lòng xem tại file `LICENSE`.
