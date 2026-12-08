# Nguồn Gốc Tài Nguyên Đồ Họa & Họa Tiết (`ASSETS.md`)

Theo mục `2` của đặc tả, toàn bộ họa tiết trang trí phải tự vẽ bằng mã SVG hoặc dùng nguồn mở có giấy phép rõ ràng, không dùng ký tự Unicode/emoji cho hành tinh và cung hoàng đạo.

## Danh Mục Tài Nguyên Hiện Có (Giai đoạn 1)

| Tài nguyên | Vị trí mã nguồn | Tác giả / Nguồn | Giấy phép | Ghi chú |
| --- | --- | --- | --- | --- |
| Đèn lồng cổ phong (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Họa tiết header Phương Đông, đung đưa nhẹ bằng CSS `transform: rotate()` |
| Hoa gió / Astrolabe thu nhỏ (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Họa tiết header & cổng Phương Tây |
| Lôi văn góc khung & Mây cuộn (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Trang trí viền khung Phương Đông |
| Cartouche & Vòng chia độ sơ cấp (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Trang trí viền khung Phương Tây |
| Vân giấy tĩnh (SVG noise / pattern tĩnh) | `src/app/globals.css` | Data-URI SVG tĩnh tự sinh (render 1 lần, không animate) | MIT / Thuộc dự án | Dung lượng < 2 KB, thay ảnh nền nặng |
| Bộ icon giao diện cơ bản | Gói `lucide-react@1.88.0` | Lucide Contributors | ISC License | Chỉ dùng cho điều hướng, loa, menu, đóng/mở |
| La Kinh chi tiết 24 Sơn & 8 Quái SVG | `src/components/east/LaKinhSvg.tsx` | Tự dựng bằng mã SVG + `textPath` | MIT / Thuộc dự án | Sinh hoàn toàn bằng code, không dùng ký tự Unicode Bát Quái |
| Đồng tiền cổ lỗ vuông lật 3D (SVG) | `src/components/east/GieoQueClient.tsx` | Tự dựng bằng mã SVG | MIT / Thuộc dự án | Lật bằng CSS `transform: rotateX/Y`, tự hạ về `fade` khi `prefers-reduced-motion` |
| Đồ hình 6 hào Kinh Dịch & Ấn triện Chu Sa | `src/components/east/EastScrollPrimitives.tsx` | Tự dựng bằng mã SVG & CSS | MIT / Thuộc dự án | Hiển thị vạch Dương/Âm và dấu hào động 6 (`×`), 9 (`○`) |
| Bộ 12 glyph cung hoàng đạo & 10 glyph hành tinh (`TODO-REVIEW`) | `src/components/west/AstroGlyphs.tsx` | Tự vẽ nét SVG đơn giản (chưa có SVG từ người dùng) | MIT / Thuộc dự án | Đánh dấu `TODO-REVIEW`, tuyệt đối không dùng ký tự Unicode |
| Astrolabe chi tiết & Natal Chart SVG | `src/components/west/AstrolabeSvg.tsx`, `src/components/west/NatalChartSvg.tsx` | Tự dựng bằng mã SVG (`textPath`, `stroke-dashoffset`) | MIT / Thuộc dự án | Không dùng canvas, không dùng Unicode |
| Font `BeVietnamPro-Regular.ttf`, `BeVietnamPro-Bold.ttf`, `CormorantGaramond-Bold.ttf` | `src/assets/fonts/` | Google Fonts chính thức (`github.com/google/fonts`) | SIL Open Font License 1.1 | Tải theo chỉ đạo của người dùng ngày `2026-12-08` phục vụ `ImageResponse` ở `/og` |
