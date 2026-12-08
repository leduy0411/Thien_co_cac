import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Giới Thiệu',
  description: 'Giới thiệu về Thiên Cơ Các — website tra cứu huyền học Đông – Tây cổ phong, miễn phí và không lưu trữ cơ sở dữ liệu.',
  alternates: {
    canonical: '/gioi-thieu',
  },
};

export default function AboutPage() {
  return (
    <section className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal">Hồ Sơ Thư Các</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Giới Thiệu Về Thiên Cơ Các
        </h1>
      </header>

      <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
        <p>
          <strong>Thiên Cơ Các</strong> là không gian tra cứu huyền học cổ phong miễn phí, kết hợp hai
          truyền thống tri thức cổ đại: lịch pháp – mệnh lý Phương Đông (Tử Vi, Bát Tự, Kinh Dịch, Lịch Vạn Niên)
          và chiêm tinh học thiên văn Phương Tây (Natal Chart, Synastry, Lịch Thiên Văn).
        </p>
        <p>
          Toàn bộ phép tính thiên văn và lịch pháp được thực hiện trực tiếp ngay trên trình duyệt theo kiến trúc
          <strong> Zero-DB</strong> (không cơ sở dữ liệu người dùng), giúp tốc độ phản hồi tức thì và bảo vệ
          quyền riêng tư cá nhân.
        </p>
        <p className="text-text-muted text-sm">
          Lưu ý: Mọi nội dung và kết quả tra cứu trên Thiên Cơ Các chỉ mang tính chất giải trí, văn hóa và tham khảo,
          không thay thế cho tư vấn y tế, pháp lý hay tài chính chuyên nghiệp.
        </p>
      </div>

      <div className="pt-4">
        <Link
          href="/"
          className="touch-target inline-flex items-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
        >
          Về Cổng Chọn Đông – Tây
        </Link>
      </div>
    </section>
  );
}
