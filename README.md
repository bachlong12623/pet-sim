# 🌟 Pet Sim - Game Nuôi Thú Ảo

Game nuôi thú ảo dễ thương, chơi được trên **điện thoại** và **máy tính** qua trình duyệt web.

## 🎮 Cách chơi

1. **Chọn thú cưng** — Mèo, Chó, Thỏ hoặc Rồng
2. **Đặt tên** cho thú cưng của bạn
3. **Chăm sóc** thú bằng các hành động:
   - 🍖 **Cho ăn** — Tăng độ no
   - 🎾 **Chơi** — Tăng hạnh phúc (tốn năng lượng)
   - 😴 **Ngủ** — Hồi phục năng lượng
   - 🛁 **Tắm** — Tăng vệ sinh
   - 💊 **Chữa** — Hồi sức khỏe khi bị ốm

## 📊 Hệ thống game

- **5 chỉ số**: Đói, Vui, Năng lượng, Vệ sinh, Sức khỏe
- **Lên cấp & tiến hóa**: Trứng → Sơ sinh → Trẻ → Trưởng thành
- **Tự động lưu**: Tiến trình được lưu trên trình duyệt (localStorage)
- **Offline**: Thú vẫn thay đổi khi bạn quay lại sau một thời gian

## 🚀 Deploy lên GitHub Pages

### Bước 1: Push code lên GitHub

```bash
git add .
git commit -m "Thêm game nuôi thú ảo Pet Sim"
git push origin main
```

### Bước 2: Bật GitHub Pages

1. Vào repo trên GitHub → **Settings** → **Pages**
2. Trong **Source**, chọn **GitHub Actions**
3. Sau khi workflow chạy xong, game sẽ có tại:
   `https://<username>.github.io/pet-sim/`

### Bước 3: Chơi game

Mở link trên **điện thoại** hoặc **máy tính** — không cần cài đặt gì!

## 💻 Chạy local

Mở file `index.html` trực tiếp, hoặc dùng server đơn giản:

```bash
npx serve .
```

Truy cập `http://localhost:3000`

## 📁 Cấu trúc project

```
pet-sim/
├── index.html          # Trang chính
├── css/style.css       # Giao diện responsive
├── js/
│   ├── pet.js          # Logic thú cưng
│   └── game.js         # Điều khiển game & UI
└── .github/workflows/
    └── deploy.yml      # Tự động deploy GitHub Pages
```

## 🛠 Công nghệ

- HTML5, CSS3, JavaScript thuần (không cần build)
- Responsive design — tối ưu cho mobile & desktop
- localStorage — lưu tiến trình offline

---

Made with 💕 — Chúc bạn nuôi thú vui vẻ!
