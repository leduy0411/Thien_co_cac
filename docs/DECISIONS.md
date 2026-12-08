# Nhật Ký Quyết Định Kỹ Thuật (`DECISIONS.md`)

Tài liệu này ghi lại mọi quyết định thiết kế và kỹ thuật không được quy định chi tiết trong đặc tả gốc (theo mục `0.5`).

## Giai đoạn 1: Khung dự án

1. **Tên gói `package.json` (`thien-co-cac`)**:
   - Thư mục làm việc tên `Thiên Cơ Các` có dấu tiếng Việt và khoảng trắng, không hợp lệ cho trường `"name"` của npm. Khởi tạo mẫu với định danh ASCII `"thien-co-cac"` rồi đặt toàn bộ mã nguồn trực tiếp tại thư mục gốc `d:\Thiên Cơ Các`.

2. **Phiên bản Node.js tối thiểu `>=22.12.0` (CI chạy Node 24 LTS)**:
   - Đặc tả yêu cầu `Node >= 20`. Bản `vitest@5.1.2` yêu cầu `node: "^22.12.0 || ^24.0.0 || >=26.0.0"` và `peerOptional @types/node@^22.0.0 || >=24.0.0`. Do máy phát triển dùng Node `24.11.1`, dự án ghim `@types/node@24.19.4` và cấu hình GitHub Actions chạy Node `24` để tương thích tuyệt đối mà không cần `--legacy-peer-deps`.

3. **Khai báo kiểu nội bộ cho `qrcode` (`src/types/qrcode.d.ts`)**:
   - Gói `qrcode@1.5.4` không kèm tệp `.d.ts`. Để tuân thủ nghiêm mục `0.2` (không tự ý cài thêm gói `@types/qrcode` ngoài danh sách mục 1), dự án khai báo module ambient `src/types/qrcode.d.ts` phục vụ TypeScript `strict`.

4. **Subset của ba bộ font Google (`next/font/google`)**:
   - `Cormorant Garamond` (weight `500, 600, 700`) và `Be Vietnam Pro` (weight `400, 500, 600`) nạp `subsets: ['vietnamese', 'latin']`.
   - `Cinzel` (weight `500, 700`) trên Google Fonts chỉ hỗ trợ `latin` và `latin-ext` (không có subset `vietnamese`), phù hợp đúng yêu cầu đặc tả: chỉ dùng `Cinzel` cho chữ Latin không dấu, số La Mã và độ số.

5. **Giá trị dự phòng của `NEXT_PUBLIC_SITE_URL` khi build cục bộ/CI**:
   - `metadataBase` trong `src/app/layout.tsx` đọc từ `process.env.NEXT_PUBLIC_SITE_URL`. Nếu biến môi trường chưa được khai báo hoặc không phải URL hợp lệ trong môi trường phát triển cục bộ, hệ thống dự phòng an toàn về `http://localhost:3000` để lệnh `npm run build` không gãy; trước khi phát hành chính thức (Giai đoạn 8) bắt buộc đặt URL thật.

6. **Mở rộng biến màu dẫn xuất đạt chuẩn WCAG AA trong `theme-tokens.ts` và `globals.css`**:
   - Giữ nguyên 100% 5 cặp màu gốc của đặc tả cho cả hai phân khu (`east` và `west`).
   - Bổ sung các biến dẫn xuất đồng bộ 1–1 giữa `src/lib/theme-tokens.ts` và `src/app/globals.css` (`bgElevated`, `textMuted`, `accentText`, `onAccentPrimary`, `onAccentSecondary`, `inkOnSurface`) để mọi tổ hợp chữ/nền đều được kiểm định tự động đạt ngưỡng WCAG `>= 4.5:1` (hoặc `>= 3.0:1` với chữ lớn) trong `src/tests/contrast.test.ts`. Đặc biệt, chữ đặt trên nền nhấn chính Phương Tây (`#3f7f74`) dùng sắc sáng `#ffffff` (đạt `4.67:1`, vượt ngưỡng `4.5:1`, trong khi màu giấy da `#d9cfb4` chỉ đạt `3.01:1`).

7. **Âm thanh cổ phong tổng hợp bằng Web Audio API**:
   - Thay vì nạp tệp âm thanh MP3/WAV ngoài gây nặng tải trang, nút loa trên `RealmHeader` / `MobileDrawer` mặc định tắt (`soundEnabled = false`) và khi người dùng chủ động bật sẽ dùng Web Audio API tạo âm chuông đồng / khánh ngọc nhẹ nhàng khi chuyển phân khu Đông ⇄ Tây.

8. **Hai trang sảnh phân khu tạm thời (`/phuong-dong` và `/phuong-tay`) ở Giai đoạn 1**:
   - Cổng Chọn `/` có liên kết `<a>` dẫn vào hai phân khu và `RealmHeader` có nút chuyển Đông ⇄ Tây. Để người dùng bấm vào không gặp lỗi `404` ngay ở Giai đoạn 1 và kiểm chứng trực quan cả hai theme `[data-theme="east"]` và `[data-theme="west"]`, dự án tạo sẵn hai trang khung sảnh `/phuong-dong/page.tsx` và `/phuong-tay/page.tsx` (sẽ được hoàn thiện đầy đủ ở Giai đoạn 3 và Giai đoạn 5).
