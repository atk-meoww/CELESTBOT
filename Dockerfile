FROM node:20-alpine

# Cài đặt các gói phụ thuộc hệ thống cần thiết cho python/C++ build (sqlite3, canvas, ffmpeg...)
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    pango-dev \
    jpeg-dev \
    giflib-dev \
    librsvg-dev \
    ffmpeg

# Đặt thư mục làm việc mặc định trong container
WORKDIR /usr/src/app

# Sao chép package.json và package-lock.json trước để tận dụng cache Docker
COPY package*.json ./

# Cài đặt thư viện Node.js
RUN npm install

# Sao chép toàn bộ mã nguồn vào container
COPY . .

# Khởi chạy ứng dụng
CMD ["npm", "start"]
