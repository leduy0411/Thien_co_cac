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

## Giai đoạn 2: Engine lịch lõi và schema URL

1. **Nguồn lịch thiên văn cho thuật toán Hồ Ngọc Đức (`lunar-calendar.ts`)**:
   - Áp dụng đúng hệ quy tắc lịch Âm Việt Nam của Hồ Ngọc Đức theo múi giờ chuẩn `UTC+7` (`420` phút): ngày bắt đầu lúc `00:00 UTC+7`, tháng 11 Âm lịch là tháng chứa Đông Chí (`270°`), khi giữa hai tháng 11 có 13 tháng thì tháng đầu tiên không chứa Trung khí làm tháng nhuận.
   - Thay vì dùng xấp xỉ đa thức Meeus rút gọn 3 số hạng (có thể trôi tới ~13 phút so với lịch thiên văn hiện đại và vượt ngưỡng kiểm tra chéo `< 5 phút`), `lunar-calendar.ts` tìm điểm Sóc bằng `SearchMoonPhase(0, ...)` và tìm 12 Trung khí bằng bisection trên kinh độ Mặt Trời biểu kiến `SunPosition` của `astronomy-engine` (sai số `< 0,5 giây`, đồng nhất dưới `0,02 phút` khi kiểm tra chéo với `SearchSunLongitude` của `solar-terms.ts` trên toàn bộ 201 năm `1900–2100`).

2. **Kiểm biên `lunarToSolar` tại đầu năm Dương lịch 1900**:
   - Các ngày Dương lịch đầu tháng `01/1900` (từ `1900-01-01` đến `1900-01-30`) thuộc tháng Chạp năm Âm lịch `1899` (`1/12/1899` đến `30/12/1899`). Để phép `lunarToSolar(solarToLunar(d))` round-trip trọn vẹn từ `1900-01-01` (`jd = 2415021`) đến `2100-12-31` (`jd = 2488434`), bảng tháng nội bộ cho phép tra năm Âm `1899` nhưng chặn biên nghiêm ngặt trên JDN Dương lịch đầu ra `[2415021..2488434]` (`1899-12-31` và `2101-01-01` đều ném `RangeError`).

3. **Phạm vi phát cảnh báo `rat-hour-ambiguous`**:
   - Khung giờ `23:00–23:59` (Dạ Tý / Tý muộn) là khoảng duy nhất có sự khác biệt giữa hai quy ước `'next-day-at-23'` (đổi sang ngày hôm sau từ `23:00`) và `'same-day-until-24'` (giữ ngày cũ đến `24:00`). Cả hai chế độ đều phát cảnh báo `'rat-hour-ambiguous'` khi `hour === 23`, khớp trực tiếp với bộ fixture Giờ Tý ở mục 5 (`00:30` không phát cảnh báo vì hai chế độ đồng nhất ngày và giờ).

4. **Ngưỡng cảnh báo `near-term-boundary` mặc định là `30 phút`**:
   - Trong `resolveBattuYearAndMonthAtUtc`, nếu thời điểm sinh cách ranh giới chuyển 1 trong 12 Tiết không quá `30 phút` (có thể truyền tham số tùy chỉnh), cờ `isNearTermBoundary` bật `true` để tầng Bát Tự phát cảnh báo `near-term-boundary`.

## Giai đoạn 3: Phương Đông cơ bản

1. **Đặt `cacheComponents: false` trong `next.config.ts`**:
   - Khung mẫu `create-next-app@16.5.1` bật sẵn `cacheComponents: true`, chế độ này cấm `generateStaticParams()` trả về mảng rỗng `[]` khi build. Vì ở Giai đoạn 3 toàn bộ mục trong `zodiac-12.json`, `hexagrams-64.json`, `compatibility-east.json` đều để `contentStatus: 'draft'` chờ người dùng duyệt (và ở Giai đoạn 7 hai nhóm cặp hợp tuổi/hợp cung vẫn giữ `draft`), tắt `cacheComponents: false` giúp Next.js App Router hỗ trợ tự nhiên `generateStaticParams() -> []`, chỉ sinh tĩnh đúng các mục `published`, còn trang `draft` vẫn mở được và gắn `robots: { index: false }`.

2. **Tổ chức segment động `[pair]` cho đường dẫn `/phuong-dong/hop-tuoi/[a]-[b]`**:
   - Next.js App Router yêu cầu tên thư mục động bọc trọn một tham số (`[pair]`), không hỗ trợ cú pháp hai biến trong một thư mục `[a]-[b]`. Route đặt tại `src/app/phuong-dong/hop-tuoi/[pair]/page.tsx`, giải mã `[a]-[b]` qua `resolveEastPairSlug`: nếu `indexA > indexB` sẽ gọi `permanentRedirect` trả mã HTTP `308` về đường dẫn chuẩn `b-a`.

3. **Quy ước slug 12 Con Giáp không dấu gạch ngang (`Tý -> ty`, `Tỵ -> ti`)**:
   - Mười hai Địa Chi dùng bộ slug đơn từ `ty, suu, dan, mao, thin, ti, ngo, mui, than, dau, tuat, hoi` để phân biệt rõ Tý và Tỵ, đồng thời giữ URL hợp tuổi `ty-suu`, `thin-ti` gọn sạch.

4. **Ba tab Form nhập nhanh tại `/phuong-dong` trong Giai đoạn 3**:
   - Kết nối trực tiếp tới 3 công cụ đã hoàn chỉnh ở Giai đoạn 3 (`Lịch Vạn Niên`, `Xin Quẻ Dịch`, `Hợp Tuổi`) để không có liên kết chờ; sang Giai đoạn 4 sẽ bổ sung/mở rộng lối lập lá số `Bát Tự` và `Tử Vi`.

## Giai đoạn 4: Bát Tự và Tử Vi

1. **Xử lý khi không rõ giờ sinh (`time === null`) ở hai engine**:
   - `bat-tu-engine.ts`: giữ đúng `hourPillar: null`, thống kê `elementCount` trên 6 chữ (Năm – Tháng – Ngày), phát `unknown-birth-time`, và kiểm tra xem trong ngày địa phương `00:00..23:59` có điểm chuyển Tiết Khí nào không để phát kèm `near-term-boundary`.
   - `tu-vi-engine.ts`: kiểu `TuViChart` yêu cầu `hourPillar: CanChiPillar`; khi `time === null`, hệ thống tạm dùng giờ Tý (`00:00`) để dựng bàn mẫu tham khảo, đồng thời phát cảnh báo `unknown-birth-time` và ghi chú rõ trong `notes`.

2. **Quy ước an sao Tử Vi Việt Nam cấu hình qua `TuViOptions` (`tu-vi-engine.ts`)**:
   - `tuanRule: 'standard-vn'` xác định 2 cung Tuần Không theo tuần Giáp của Can Chi năm Âm lịch (`chiIndex - canIndex + 10`).
   - `trietRule: 'year-can-vn'` xác định 2 cung Triệt Lộ theo Thiên Can năm Âm lịch (Giáp/Kỷ -> Thân-Dậu; Ất/Canh -> Ngọ-Mùi; Bính/Tân -> Thìn-Tỵ; Đinh/Nhâm -> Dần-Mão; Mậu/Quý -> Tý-Sửu).
   - `tuHoaTable` tách hoàn toàn thành tham số trong `TuViOptions` (có bảng mặc định phổ biến tại Việt Nam `DEFAULT_TU_HOA_TABLE` cho 10 Thiên Can) để dễ dàng đổi quy ước cho Can Canh / Nhâm hoặc đối chiếu với `tuvi-reference.json` khi người dùng cung cấp.

3. **Dừng tại cuối Giai đoạn 4 do thiếu `src/tests/fixtures/tuvi-reference.json`**:
   - Theo mục `0.3` và mục `6` (Giai đoạn 4), không được tự soạn bộ lá số đối chiếu mẫu; đã hoàn thành toàn bộ mã nguồn, giao diện và test cấu trúc/Bát Tự, và tạm dừng hỏi người dùng cung cấp `src/tests/fixtures/tuvi-reference.json` (~20 lá số tham chiếu) để đối chiếu trước khi chuyển sang Giai đoạn 5.
4. **Xác nhận tạm hoãn dữ liệu đối chiếu từ người dùng**:
   - Theo chỉ đạo của người dùng ngày `2026-12-08`, tạm bỏ qua `tuvi-reference.json` và `natal-reference.json` ở giai đoạn dựng khung tính năng để giữ tiến độ; giữ `stars-14.json` ở trạng thái `draft`, và **bắt buộc bổ sung đối chiếu với nguồn tham chiếu trước khi phát hành chính thức**.

## Giai đoạn 5: Phương Tây

1. **Glyph SVG tự vẽ nét đơn giản đánh dấu `TODO-REVIEW`**:
   - Thư mục `src/assets/glyphs/` chưa có tệp SVG do người dùng cung cấp, nên đã dựng trọn 12 glyph cung hoàng đạo và 10 glyph hành tinh bằng SVG nét mảnh trong `src/components/west/AstroGlyphs.tsx` (kèm `data-review-status="TODO-REVIEW"` và ghi nhận trong `docs/ASSETS.md`), tuyệt đối không dùng ký tự Unicode để tránh biến thành emoji.

2. **Xử lý khi thiếu giờ sinh hoặc thiếu nơi sinh (`astrology-engine.ts` và `BanDoSaoClient.tsx`)**:
   - Thiếu giờ sinh (`time === null`): engine tính cả 10 thiên thể tại `00:00` và `23:59` địa phương; bất kỳ hành tinh nào đổi cung trong ngày đều gắn `possibleSigns: [signAt00, signAt2359]` và phát `ambiguous-sign-unknown-time`; trên UI chỉ hiển thị thẻ Mặt Trời & Mặt Trăng (kèm ghi chú các thiên thể khác nếu đổi cung trong ngày), ẩn hoàn toàn thẻ Rising và 12 Nhà.
   - Thiếu nơi sinh: ẩn Rising và 12 Nhà, chỉ hiển thị Mặt Trời & Mặt Trăng kèm thông báo rõ ràng.

3. **Tạm hoãn `natal-reference.json`**:
   - Theo chỉ đạo của người dùng ngày `2026-12-08`, giữ `signs-12.json` và `compatibility-west.json` ở trạng thái `draft`, và sẽ bổ sung kiểm tra đối chiếu với `natal-reference.json` (hành tinh lệch `< 0,1°`, Ascendant lệch `< 0,5°`) trước khi phát hành chính thức.

## Giai đoạn 6: Chia sẻ và quyền riêng tư

1. **Tải font TTF từ Google Fonts vào `src/assets/fonts/`**:
   - Được người dùng cho phép tải trực tiếp từ kho chính thức `github.com/google/fonts`. `BeVietnamPro-Regular.ttf` (`132 KB`) và `BeVietnamPro-Bold.ttf` (`140 KB`) là font tĩnh (static TTF) hỗ trợ đầy đủ tiếng Việt, tổng dung lượng `272 KB` (dưới ngưỡng `500 KB` của `ImageResponse` Satori), nên được dùng trực tiếp trong `src/app/og/route.tsx`.

2. **Điều hướng phía client tại `/chia-se/[tool]`**:
   - `src/app/chia-se/[tool]/page.tsx` giữ nguyên cấu trúc Server Component trả đầy đủ thẻ Open Graph (`og:url` trỏ URL chia sẻ, `canonical` trỏ trang công cụ, `robots: { index: false, follow: false }`). Điều hướng sang công cụ đích chỉ chạy sau khi mount phía client qua `router.replace`, kèm thẻ `<a>` dự phòng cho môi trường tắt JavaScript (tuyệt đối không dùng HTTP redirect hay `meta refresh` để crawler mạng xã hội đọc trọn preview).

## Giai đoạn 7: Nội dung và SEO

1. **Công bố đợt đầu đúng theo đặc tả Giai đoạn 7**:
   - Đã chuyển `contentStatus` sang `'published'` cho **12 con giáp** (`zodiac-12.json`), **64 quẻ Kinh Dịch** (`hexagrams-64.json`), **14 chính tinh** (`stars-14.json`) và **12 cung hoàng đạo** (`signs-12.json`) để `generateStaticParams()` và `sitemap.ts` sinh tĩnh trọn vẹn `116` trang công khai (`14` trang tĩnh/công cụ + `102` trang chi tiết).
   - Hai nhóm trang cặp (`compatibility-east.json` — `78` cặp hợp tuổi) giữ ở `'draft'` (`noindex`, không vào `sitemap.xml`) cho đến khi bổ sung nội dung chuyên sâu riêng biệt cho từng cặp.
   - Bổ sung JSON-LD (`WebApplication`, `BreadcrumbList`, `FAQPage`), liên kết chéo và mục Hỏi Đáp + ứng dụng để mỗi trang chi tiết đạt khung nội dung tối thiểu ~300 chữ.

## Giai đoạn Tái cấu trúc: Chuyển 100% sang Huyền học Phương Đông & Hiệu ứng Cổ phong

1. **Gỡ bỏ hoàn toàn phân khu Phương Tây, giữ `astronomy-engine` cho 24 Tiết Khí & Sóc**:
   - Đã xóa trọn bộ `src/app/phuong-tay/`, `src/components/west/`, `src/data/west/`, `src/data/places.json`, `src/lib/west-data.ts`, `src/lib/engines/astrology-engine.ts`, `src/tests/astrology.test.ts` cùng cổng chia 50/50 cũ.
   - Giữ nguyên gói `astronomy-engine` trong `package.json` vì `solar-terms.ts` và `lunar-calendar.ts` dùng nó để giải phương trình kinh độ Mặt Trời 24 Tiết Khí và Sóc cho Bát Tự / Lịch Âm.
   - Khóa toàn site theo bảng màu Cổ phong Phương Đông (`#14110f`, `#e8dcc0`, `#b08d3c`, `#b3261e`, `#6b4f2a`), đưa trực tiếp 6 mục Phương Đông lên Header (*Tử Vi, Bát Tự, Gieo Quẻ, Lịch Vạn Niên, 12 Con Giáp, 14 Chính Tinh*) và tạo thêm 2 trang thư mục `/phuong-dong/con-giap` & `/phuong-dong/sao` (`sitemap.ts` xuất bản đúng `102` URL Phương Đông).

2. **Bốn hệ thống hiệu ứng cổ phong thuần SVG + CSS (`transform`, `opacity`, `stroke-dashoffset`)**:
   - Không dùng `<canvas>`, không dùng `backdrop-filter`, tự động tạm dừng khi tab ẩn (`visibilitychange`) và hạ về tĩnh khi `prefers-reduced-motion: reduce`.
   - Gồm: (1) Vòng Tinh Bàn 12 Địa Chi ở `z-0` & Ấn triện đỏ chu sa đóng xuống (`.animate-seal-stamp`), (2) `SolarTermsCalibration.tsx` quét 24 Tiết Khí đồng bộ 4 thẻ hiệu chỉnh lịch pháp ở `/` và `/phuong-dong/bat-tu`, (3) Thiên Bàn Tử Vi 4×4 phủ 4 tia nối Tứ Hóa tự vẽ từ tâm kèm cột Nhận diện Cách Cục (`detectTuViPatterns`), và (4) Giao diện sách cổ kẻ cột dọc đóng dấu độ sáng (*Miếu, Vượng, Đắc, Bình, Hãm*) theo nhịp kèm `BigDipperConstellation.tsx`.
