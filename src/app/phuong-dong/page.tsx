import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllHexagrams, getZodiacCardSlices } from '@/lib/east-data';
import { CloudDividerSvg, FretCornerSvg } from '@/components/ornaments/AntiqueOrnaments';
import { EastHeroLaKinh } from '@/components/east/EastHeroLaKinh';
import { EastQuickForm } from '@/components/east/EastQuickForm';
import { ZodiacGrid12 } from '@/components/east/ZodiacGrid12';

export const metadata: Metadata = {
  title: 'Phân Khu Huyền Học Phương Đông — Lịch Vạn Niên, Kinh Dịch & 12 Con Giáp',
  description:
    'Tra cứu Lịch Vạn Niên Âm – Dương Hồ Ngọc Đức, Gieo Quẻ Kinh Dịch 64 quẻ bằng đồng tiền cổ, hồ sơ 12 Con Giáp và đối chiếu Hợp Tuổi.',
  alternates: {
    canonical: '/phuong-dong',
  },
};

export default function EastRealmHubPage() {
  const zodiacSlices = getZodiacCardSlices();
  const featuredHexagrams = getAllHexagrams().filter((h) =>
    [1, 2, 11, 15, 29, 30, 63, 64].includes(h.number)
  );

  return (
    <section className="px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Khối Hero La Kinh SVG + Form nhập nhanh 3 tab */}
        <div className="relative rounded border border-metal/55 bg-bg-elevated p-5 sm:p-8 lg:p-10">
          <FretCornerSvg className="pointer-events-none absolute top-3 left-3 w-7 h-7 text-metal opacity-65" />
          <FretCornerSvg className="pointer-events-none absolute top-3 right-3 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
          <FretCornerSvg className="pointer-events-none absolute bottom-3 left-3 w-7 h-7 text-metal opacity-65 scale-y-[-1]" />
          <FretCornerSvg className="pointer-events-none absolute bottom-3 right-3 w-7 h-7 text-metal opacity-65 scale-[-1]" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
              <EastHeroLaKinh />
              <p className="text-xs uppercase tracking-widest text-metal font-medium">
                Đông Phương Huyền Học
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text leading-tight">
                Sảnh Lịch Pháp &amp; Bốc Dịch Cổ Truyền
              </h1>
              <CloudDividerSvg className="w-40 h-5 text-metal" />
              <p className="text-sm text-text-muted max-w-md leading-relaxed">
                Khám phá chu kỳ Sóc – Vọng, 24 Tiết Khí, 64 quẻ Kinh Dịch và 12 Địa Chi tính toán
                trực tiếp trên thiết bị của bạn.
              </p>
            </div>

            <div className="lg:col-span-7">
              <EastQuickForm zodiacSlices={zodiacSlices} />
            </div>
          </div>
        </div>

        {/* Lối tắt công cụ chính Phương Đông */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/phuong-dong/tu-vi"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Tử Vi Đẩu Số · Thập Nhị Cung
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Lá Số Tử Vi Việt Nam
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                An 12 cung Thiên Bàn, 14 chính tinh, phụ tinh, Tuần – Triệt – Tứ Hóa và nối đường
                Tam Hợp – Xung Chiếu trực quan.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-metal">
              <span>Lập Lá Số Tử Vi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/phuong-dong/bat-tu"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Tứ Trụ Mệnh Lý · Chuẩn Tiết Khí
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Bát Tự Tứ Trụ &amp; Ngũ Hành
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Tính bốn trụ Năm – Tháng – Ngày – Giờ chuẩn điểm Lập Xuân và 12 Tiết, biểu đồ 5
                hành và công tắc Giờ Dạ Tý.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-metal">
              <span>Lập Lá Số Bát Tự</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/phuong-dong/lich-van-nien"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Công Cụ Lịch Pháp · UTC+7
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Lịch Vạn Niên Âm – Dương
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Xem lịch tháng Âm – Dương song hành, đổi ngày hai chiều có kiểm tháng nhuận, tra Can
                Chi ngày giờ, Tiết Khí và 6 khung Giờ Hoàng Đạo.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-metal">
              <span>Mở Lịch Vạn Niên</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/phuong-dong/gieo-que"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Kinh Dịch Chu Dịch · 64 Quẻ
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Gieo Quẻ Ba Đồng Tiền Cổ
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Gieo từng hào từ Sơ đến Thượng hoặc gieo nhanh 6 hào bằng nguồn ngẫu nhiên mật mã,
                lập Quẻ Chủ, Quẻ Hỗ, Quẻ Biến và lưu liên kết <code>?q=</code>.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-metal">
              <span>Mở Bàn Gieo Quẻ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* 12 Con Giáp (6x2 Desktop, snap-x Mobile) */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-metal/35 pb-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-metal font-medium">
                Thập Nhị Địa Chi
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                Mười Hai Con Giáp
              </h2>
            </div>
            <p className="text-xs text-text-muted">
              Vuốt ngang trên di động để xem trọn 12 cung Địa Chi
            </p>
          </div>

          <ZodiacGrid12 zodiacSlices={zodiacSlices} />
        </div>

        {/* Thư mục tiêu biểu 64 Quẻ Kinh Dịch */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-metal/35 pb-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-metal font-medium">
                Chu Dịch Lục Thập Tứ Quái
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                Các Quẻ Tiêu Biểu Trong 64 Quẻ
              </h2>
            </div>
            <Link
              href="/phuong-dong/gieo-que"
              className="touch-target inline-flex items-center gap-1.5 text-xs sm:text-sm text-metal hover:underline"
            >
              <span>Vào bàn Gieo Quẻ đầy đủ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredHexagrams.map((hex) => (
              <Link
                key={hex.slug}
                href={`/phuong-dong/que/${hex.slug}`}
                className="touch-target rounded border border-metal/40 bg-bg-elevated p-4 space-y-1.5 antique-hover-lift hover:border-metal"
              >
                <p className="font-ritual text-xs text-metal">
                  QUẺ SỐ {hex.number}
                </p>
                <h3 className="font-heading text-lg font-bold text-surface-text">
                  {hex.fullName}
                </h3>
                <p className="text-xs text-text-muted line-clamp-2">{hex.theme}</p>
              </Link>
            ))}
          </div>
        </div>

        <p className="text-xs text-text-muted text-center pt-2">
          Nội dung mang tính giải trí, tham khảo.
        </p>
      </div>
    </section>
  );
}
