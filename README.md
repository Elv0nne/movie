# Movie47 - Web Xem Phim Online (KKPhim API)

Ứng dụng web xem phim xây dựng bằng **Vue 3 + Vite + Vue Router + HLS.js**, sử dụng giao diện dark-mode theo mẫu Anime47 và tích hợp đầy đủ **KKPhim API** (`https://phimapi.com`).

## Tính năng chính
- **Trang chủ**: Hero Carousel phim nổi bật, Thịnh hành hôm nay, Phim mới cập nhật (tab Tất cả / Phim Bộ / Phim Lẻ / Hoạt Hình), Ngẫu nhiên (Xáo trộn), Phim Lẻ mới, BXH Xem nhiều nhất (Hôm nay / Tuần / Tháng / Năm), Bình luận mới.
- **Tìm kiếm trực tiếp (Live Search)**: Gợi ý phim ngay khi gõ từ khóa qua `/v1/api/tim-kiem`.
- **Bộ lọc nâng cao**: Lọc theo loại phim, thể loại, quốc gia, năm phát hành, ngôn ngữ (`Vietsub`, `Thuyết Minh`, `Lồng Tiếng`), và sắp xếp.
- **Chi tiết phim & Xem phim**: Thông tin chi tiết, diễn viên/ê-kíp (`/peoples`), lưu tủ phim & lịch sử xem (`localStorage`), chuyển server phát, hỗ trợ cả **HLS Player (M3U8)** và **Embed Player**.

## Cài đặt & Chạy
```bash
npm install
npm run dev
```

## Build Production
```bash
npm run build
```
