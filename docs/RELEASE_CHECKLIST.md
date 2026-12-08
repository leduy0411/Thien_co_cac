# Danh Sách Kiểm Tra Trước Khi Phát Hành (`RELEASE_CHECKLIST.md`)

## 1. Cấu Hình Môi Trường & Tên Miền (Bắt Buộc)
- [ ] Đặt biến môi trường `NEXT_PUBLIC_SITE_URL` thành tên miền chính thức (ví dụ `https://thiencocac.vn`, không có `www.` và không có dấu `/` cuối) **trước lần build phát hành**.
- [ ] Kiểm tra quy tắc chuyển hướng `308` từ `www.*` về tên miền chính đã khai báo trong `next.config.ts` (và cấu hình Domain Redirect tương ứng trên Vercel Dashboard).
- [ ] Kiểm tra gói hosting: **Vercel Hobby** chỉ dùng cho mục đích phi thương mại; nếu gắn quảng cáo hoặc thương mại hóa, chuyển sang **Vercel Pro**.

## 2. Dữ Liệu Đối Chiếu & Duyệt Nội Dung (Theo Mục 7 & `docs/DECISIONS.md`)
- [ ] Bổ sung `src/tests/fixtures/tuvi-reference.json` (~20 lá số Tử Vi tham chiếu) và chạy kiểm thử đối chiếu `tu-vi-engine.ts`.
- [ ] Bổ sung `src/tests/fixtures/natal-reference.json` (~10 bản đồ sao tham chiếu) và kiểm chứng hành tinh lệch `< 0,1°`, Ascendant lệch `< 0,5°`.
- [ ] Duyệt 22 glyph SVG đang gắn `TODO-REVIEW` trong `src/components/west/AstroGlyphs.tsx` (hoặc thay bằng SVG riêng đặt trong `src/assets/glyphs/`).
- [ ] Khi muốn mở rộng SEO cho các trang cặp Hợp Tuổi / Hợp Cung, bổ sung nội dung riêng biệt cho từng cặp trong `compatibility-east.json` và `compatibility-west.json` rồi mới đổi `contentStatus` sang `'published'`.

## 3. Kiểm Thử Thực Địa Trên Thiết Bị & Công Cụ Tìm Kiếm
- [ ] Đo **Lighthouse Mobile** trên URL triển khai thật: mục tiêu `LCP < 2,5 s`, `INP < 200 ms`, `CLS < 0,1`, `Accessibility >= 90`.
- [ ] Kiểm tra hiển thị thực tế ở màn hình `375 px` và iPhone có tai thỏ (`viewportFit: 'cover'`, `safe-area-inset-*`), điều hướng bàn phím (`Tab`, `Enter`, `Escape`) và `prefers-reduced-motion`.
- [ ] Kiểm thử chia sẻ liên kết `/chia-se/[tool]` và lưu thẻ ảnh 9:16 trên **Safari iOS**, **Zalo**, **Facebook** và **TikTok** in-app browser; ghi nhận kết quả từng nền tảng.
- [ ] Gửi `https://<ten-mien-chinh>/sitemap.xml` lên **Google Search Console** sau khi phát hành.
