# 🌟 Pet Sim - Game Nuôi Thú Ảo

Game nuôi thú ảo dễ thương, chơi được trên **điện thoại** và **máy tính** qua trình duyệt web. Có thể **cài lên màn hình chính** như một ứng dụng (PWA) và chơi **offline**.

> Phiên bản hợp nhất — tổng hợp ưu điểm từ nhiều bản thử nghiệm: nội dung game sâu (14 loài, 6 giai đoạn, 14 tương tác), PWA + service worker, âm thanh Web Audio, hiệu ứng đêm khi ngủ.

## 🎮 Cách chơi

1. **Chọn thú cưng** — 14 loài: Mèo, Chó, Thỏ, Rồng, Cánh cụt, Cú, Cáo, Gấu, Kỳ lân, Rùa, Hamster, Gấu trúc, Phượng hoàng, Cá
2. **Đặt tên** cho thú cưng của bạn
3. **Chăm sóc** thú qua 14 tương tác chia 3 nhóm:
   - 💚 **Chăm sóc**: Cho ăn, Bánh ngọt, Tắm, Chữa bệnh, Ngủ
   - 🎮 **Vui chơi**: Chơi, Đi dạo, Luyện tập, Hát, Vuốt ve
   - ✨ **Đặc biệt**: Chụp ảnh, Tặng quà, Phép thuật, Thiền
4. **Chạm vào thú cưng** để vuốt ve nhanh và nghe bé "nói chuyện"

Một số tương tác chỉ mở khóa khi thú đạt giai đoạn nhất định (🔒).

## 📊 Hệ thống game

- **5 chỉ số**: Đói, Vui, Năng lượng, Vệ sinh, Sức khỏe — giảm dần theo thời gian, bỏ bê lâu thú sẽ ốm
- **Lên cấp & tiến hóa 6 giai đoạn**: Trứng → Đang nở → Sơ sinh → Trẻ → Trưởng thành → Huyền thoại
- **Ngủ**: màn hình chuyển sang **chế độ đêm** 🌙, năng lượng hồi nhanh, tự thức dậy khi đầy
- **Âm thanh**: hiệu ứng âm thanh khi tương tác, lên cấp, tiến hóa — bật/tắt bằng nút 🔊 trên góc phải
- **Tự động lưu**: tiến trình lưu trên trình duyệt (localStorage)
- **Offline / vắng mặt**: khi bạn quay lại, chỉ số được tính bù theo thời gian vắng (tối đa 2 giờ để không bị thiệt quá nhiều) kèm lời chào "nhớ bạn"

## 📱 Cài như ứng dụng (PWA)

Sau khi mở game trên trình duyệt:

- **Android (Chrome)**: Menu ⋮ → *Thêm vào màn hình chính*
- **iPhone (Safari)**: Nút Chia sẻ → *Thêm vào MH chính*
- **Máy tính (Chrome/Edge)**: biểu tượng cài đặt trên thanh địa chỉ

Game được cache bởi service worker nên vẫn mở được khi mất mạng.

## 🚀 Deploy lên GitHub Pages

### Bước 1: Push code lên nhánh `main`

```bash
git add .
git commit -m "Thêm game nuôi thú ảo Pet Sim"
git push origin main
```

### Bước 2: Bật GitHub Pages

1. Vào repo trên GitHub → **Settings** → **Pages**
2. Trong **Source**, chọn **GitHub Actions**
3. Workflow `.github/workflows/deploy.yml` sẽ tự chạy khi push lên `main`. Sau khi xong, game có tại:
   `https://<username>.github.io/pet-sim/`

### Bước 3: Chơi game

Mở link trên **điện thoại** hoặc **máy tính** — không cần cài đặt gì!

## 💻 Chạy local

Vì có service worker, nên chạy qua một server tĩnh:

```bash
npx serve .
# hoặc
python3 -m http.server 8080
```

Truy cập `http://localhost:3000` (hoặc `:8080`).

## 📁 Cấu trúc project

```
pet-sim/
├── index.html            # Trang chính
├── css/style.css         # Giao diện responsive + chế độ đêm
├── js/
│   ├── pet.js            # Dữ liệu loài/giai đoạn/hành động + class Pet
│   └── game.js           # UI, âm thanh, lưu game, service worker
├── manifest.webmanifest  # Cấu hình PWA
├── sw.js                 # Service worker (chơi offline)
├── icon.svg              # Icon ứng dụng
├── .nojekyll             # Tắt Jekyll trên GitHub Pages
└── .github/workflows/
    └── deploy.yml        # Tự động deploy GitHub Pages
```

## 🛠 Công nghệ

- HTML5, CSS3, JavaScript thuần (không cần build)
- Responsive design — tối ưu cho mobile & desktop, hỗ trợ `prefers-reduced-motion`
- Web Audio API — âm thanh không cần file nhạc
- PWA: manifest + service worker — cài đặt được, chơi offline
- localStorage — lưu tiến trình

---

Made with 💕 — Chúc bạn nuôi thú vui vẻ!
