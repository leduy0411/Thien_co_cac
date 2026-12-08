# Danh Mục Phiên Bản Đã Ghim (Pinned Versions)

Mọi phiên bản dưới đây là phiên bản thực tế đã cài đặt và khóa trong `package.json` cùng `package-lock.json` tại thời điểm khởi tạo dự án.

## Môi Trường Thực Thi

| Thành phần | Phiên bản thực tế | Ghi chú |
| --- | --- | --- |
| Node.js | `24.11.1` | Yêu cầu `>=22.12.0` do `vitest@5.1.2` yêu cầu Node `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` (đáp ứng đặc tả `Node >= 20`) |
| npm | `11.6.2` | Quản lý gói và khóa `package-lock.json` |

## Dependencies (Runtime)

| Gói | Phiên bản đã ghim | Vai trò |
| --- | --- | --- |
| `next` | `16.5.1` | Next.js App Router, SSG, `ImageResponse` |
| `react` | `19.3.1` | UI runtime |
| `react-dom` | `19.3.1` | DOM renderer |
| `zod` | `4.6.7` | Kiểm thực schema tham số URL & dữ liệu |
| `astronomy-engine` | `2.1.19` | Tính toán thiên văn & Tiết Khí (giấy phép MIT) |
| `lucide-react` | `1.88.0` | Icon nét mảnh giao diện (thay cho emoji) |
| `html-to-image` | `1.11.13` | Xuất ảnh thẻ chia sẻ 9:16 phía client |
| `qrcode` | `1.5.4` | Tạo mã QR phía client cho thẻ chia sẻ |

## DevDependencies (Build, Lint, Test)

| Gói | Phiên bản đã ghim | Vai trò |
| --- | --- | --- |
| `typescript` | `5.9.3` | Kiểm tra kiểu tĩnh `strict: true` |
| `tailwindcss` | `4.3.3` | Tailwind CSS v4 (cấu hình trong `src/app/globals.css`, không dùng `tailwind.config`) |
| `@tailwindcss/turbopack` | `4.3.3` | Tích hợp Tailwind CSS v4 với Turbopack mặc định của Next.js 16 |
| `vitest` | `5.1.2` | Khung kiểm thử đơn vị và kiểm thử tương phản WCAG |
| `eslint` | `10.16.0` | Kiểm tra quy tắc mã nguồn |
| `eslint-config-next` | `16.5.1` | Bộ quy tắc ESLint chính thức cho Next.js & Core Web Vitals |
| `@types/node` | `24.19.4` | Định nghĩa kiểu Node.js 24 LTS |
| `@types/react` | `19.3.3` | Định nghĩa kiểu React 19 |
| `@types/react-dom` | `19.3.0` | Định nghĩa kiểu React DOM 19 |
