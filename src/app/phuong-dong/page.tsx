import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllHexagrams, getZodiacCardSlices } from '@/lib/east-data';
import {
  LacquerCorners,
  OrnateDivider,
} from '@/components/ornaments/AntiqueOrnaments';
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
      <div className="max-w-6xl mx-auto space-y-16 lg:space-y-24">
        {/* Khối Hero La Kinh + Form nhập nhanh 3 tab */}
        <div className="relative rounded border border-jade/35 bg-bg-elevated p-5 sm:p-8 lg:p-10">
          <LacquerCorners />

          <div className="relative z-[1] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
              <EastHeroLaKinh />
              <p className="text-xs uppercase tracking-widest text-jade font-semibold">
                Đông Phương Huyền Học
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-moon leading-tight">
                Sảnh Lịch Pháp &amp; Bốc Dịch Cổ Truyền
              </h1>
              <OrnateDivider className="w-full max-w-xs py-1" />
              <p className="text-sm text-text-muted max-w-md leading-relaxed">
                Khám phá chu kỳ Sóc – Vọng, 24 Tiết Khí, 64 quẻ Kinh Dịch và 12 Địa Chi tính toán
                trực tiếp trên thiết bị của bạn.
              </p>
            </div>

            <div className="lg:col-span-7">
              <EastQuickForm />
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
                Công Cụ Lịch Pháp · Giờ Việt Nam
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
                Gieo từng hào từ Sơ đến Thượng hoặc gieo nhanh 6 hào bằng ba đồng tiền cổ,
                lập Quẻ Chủ, Quẻ Hỗ, Quẻ Biến và lưu liên kết chia sẻ thuận tiện.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-metal">
              <span>Mở Bàn Gieo Quẻ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* 12 Con Giáp (4x3 Desktop, 2 cột Mobile) */}
        <section className="relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8 sm:mb-10">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.24em] text-jade font-semibold">
                Thập Nhị Địa Chi
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-moon">
                Mười Hai Con Giáp
              </h2>
            </div>
            <Link
              href="/phuong-dong/con-giap"
              className="touch-target inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-jade hover:underline shrink-0"
            >
              <span>Xem tổng quan Tam Hợp &amp; 12 Địa Chi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <ZodiacGrid12 zodiacSlices={zodiacSlices} />
        </section>

        {/* Thư mục tiêu biểu 64 Quẻ Kinh Dịch */}
        <section className="relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8 sm:mb-10">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.24em] text-jade font-semibold">
                Chu Dịch Lục Thập Tứ Quái
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-moon">
                Các Quẻ Tiêu Biểu Trong 64 Quẻ
              </h2>
            </div>
            <Link
              href="/phuong-dong/gieo-que"
              className="touch-target inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-jade hover:underline shrink-0"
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
        </section>

        <p className="text-xs text-text-muted text-center pt-2">
          Nội dung mang tính giải trí, tham khảo.
        </p>
      </div>
    </section>
  );
}
