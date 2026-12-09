# Nguồn Gốc Tài Nguyên Đồ Họa & Họa Tiết (`ASSETS.md`)

Toàn bộ họa tiết cổ phong Phương Đông của Thiên Cơ Các được dựng 100% bằng mã SVG và CSS thuần (`transform`, `opacity`, `stroke-dashoffset`), tuyệt đối không dùng `<canvas>` liên tục, không dùng `backdrop-filter` và không dùng ký tự Unicode/emoji con vật hay quẻ.

## Danh Mục Tài Nguyên Hiện Có (100% Phương Đông)

| Tài nguyên | Vị trí mã nguồn | Tác giả / Nguồn | Giấy phép | Ghi chú |
| --- | --- | --- | --- | --- |
| Đèn lồng cổ phong (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Họa tiết header Phương Đông, đung đưa nhẹ bằng CSS `transform: rotate()` |
| Lôi văn góc khung & Mây cuộn (SVG) | `src/components/ornaments/AntiqueOrnaments.tsx` | Tự dựng bằng mã SVG trong dự án | MIT / Thuộc dự án | Trang trí viền khung Đại Sảnh & cuộn thư |
| Vân giấy dó & Sách cổ kẻ cột dọc | `src/app/globals.css` | Data-URI SVG tĩnh & CSS `repeating-linear-gradient` | MIT / Thuộc dự án | Dung lượng < 1 KB, render tĩnh |
| Vòng Tinh Bàn / La Kinh 12 Địa Chi, 24 Sơn & 8 Quái SVG | `src/components/east/LaKinhSvg.tsx` | Tự dựng bằng mã SVG + `textPath` | MIT / Thuộc dự án | Xoay chậm 104s–118s ở lớp `z-0` Hero Đại Sảnh |
| Vòng 24 Tiết Khí & Kim chỉ đỏ cam quét 4 cung phần tư | `src/components/east/SolarTermsCalibration.tsx` | Tự dựng bằng mã SVG + CSS `transform` | MIT / Thuộc dự án | Đồng bộ 4 thẻ hiệu chỉnh lịch pháp tại `/` và `/phuong-dong/bat-tu` |
| Lớp SVG 4 Tia Nối Tứ Hóa trên Thiên Bàn Tử Vi 4×4 | `src/components/east/TuViClient.tsx` | Tự dựng bằng mã SVG + `stroke-dashoffset` | MIT / Thuộc dự án | Chiếu từ vòng tâm Thiên Bàn ra 4 cung chứa Hóa Lộc, Quyền, Khoa, Kỵ |
| Ấn triện Đỏ Chu Sa & Ấn Độ Sáng (Miếu/Vượng/Đắc/Bình/Hãm) | `src/components/east/EastScrollPrimitives.tsx` | Tự dựng bằng CSS `@keyframes seal-stamp-down` | MIT / Thuộc dự án | Hiệu ứng đóng dấu `scale(1.35) -> scale(1)` kèm nhịp rung nhẹ |
| Chòm Bắc Đẩu Thất Tinh nối nét (SVG) | `src/components/east/BigDipperConstellation.tsx` | Tự dựng bằng mã SVG + `stroke-dashoffset` | MIT / Thuộc dự án | 7 ngôi sao sáng lần lượt kèm đường nối tự vẽ ở chuyển mục & chân trang |
| Đồng tiền cổ lỗ vuông lật 3D & Đồ hình 6 hào Kinh Dịch | `src/components/east/GieoQueClient.tsx`, `EastScrollPrimitives.tsx` | Tự dựng bằng mã SVG | MIT / Thuộc dự án | Hạ về `fade` tĩnh khi `prefers-reduced-motion: reduce` |
| Bộ icon điều hướng cơ bản | Gói `lucide-react@1.88.0` | Lucide Contributors | ISC License | Chỉ dùng cho điều hướng, loa, menu, đóng/mở |
| Font `BeVietnamPro-Regular.ttf`, `BeVietnamPro-Bold.ttf`, `CormorantGaramond-Bold.ttf` | `src/assets/fonts/` | Google Fonts chính thức (`github.com/google/fonts`) | SIL Open Font License 1.1 | Phục vụ kết xuất ảnh động `ImageResponse` tại `/og` |
