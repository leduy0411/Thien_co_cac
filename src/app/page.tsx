import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  getAllHexagrams,
  getAllStars14,
  getZodiacCardSlices,
} from '@/lib/east-data';
import {
  LacquerCorners,
  OrnateDivider,
} from '@/components/ornaments/AntiqueOrnaments';
import { HeroAtmosphere } from '@/components/east/HeroAtmosphere';
import { HorizontalScrollBanner } from '@/components/east/HorizontalScrollBanner';
import { SealStamp } from '@/components/east/SealStamp';
import { EastQuickForm } from '@/components/east/EastQuickForm';
import { SolarTermsCalibration } from '@/components/east/SolarTermsCalibration';
import { ZodiacGrid12 } from '@/components/east/ZodiacGrid12';
import { BigDipperConstellation } from '@/components/east/BigDipperConstellation';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { RevealSection } from '@/components/motion/RevealSection';
import { InkBloomReveal } from '@/components/motion/InkBloomReveal';
import { ScrollUnrollCard } from '@/components/motion/ScrollUnrollCard';
import { InkDivider, SectionHeader } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Thiên Cơ Các — Đại Sảnh Huyền Học Phương Đông Cổ Phong',
  description:
    'Tra cứu miễn phí Tử Vi Đẩu Số, Bát Tự Tứ Trụ chuẩn 24 Tiết Khí, Gieo Quẻ Kinh Dịch 64 quẻ, Lịch Vạn Niên Âm – Dương chuẩn giờ Việt Nam, 12 Con Giáp và 14 Chính Tinh. Riêng tư tuyệt đối, không lưu dữ liệu lên máy chủ.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  const zodiacSlices = getZodiacCardSlices();
  const featuredStars = getAllStars14().slice(0, 7);
  const featuredHexagrams = getAllHexagrams().filter((h) =>
    [1, 2, 11, 14, 15, 29, 30, 63].includes(h.number)
  );

  return (
    <div className="flex-1 flex flex-col">
      {/* 1. HERO 5 LỚP TIÊN HIỆP: Hòa màu xanh mực đêm, núi/tùng mềm mép, ánh trăng, trận pháp Bát Quái, nút kính mờ & ấn triện góc tiêu đề */}
      <HeroAtmosphere>
        <div className="max-w-2xl mx-auto text-center space-y-4 md:space-y-5">
          <p className="font-body text-xs sm:text-[13px] tracking-[0.26em] uppercase text-jade font-semibold [text-shadow:0_2px_10px_rgba(5,8,15,0.95),0_0_18px_rgba(10,15,26,0.9)]">
            VÂN HẢI TIÊN SƠN · THIÊN CƠ CÁC
          </p>

          {/* Tiêu đề kèm Ấn triện nghiêng -4 độ chồng nhẹ lên góc phải cuối dòng tiêu đề */}
          <div className="relative inline-block max-w-full">
            <h1
              className="font-heading text-3xl sm:text-5xl lg:text-[54px] xl:text-6xl font-bold tracking-[0.06em] text-moon leading-[1.12] px-2 sm:px-6"
              style={{
                textShadow:
                  '0 0 28px rgba(111, 211, 193, 0.25), 0 2px 12px rgba(10, 15, 26, 0.8)',
              }}
            >
              Thư Các Mệnh Lý Giữa Biển Mây
            </h1>

            <span
              aria-hidden="true"
              className="hidden sm:inline-flex pointer-events-none absolute -right-1 -bottom-3 md:-right-2 md:-bottom-2 -rotate-4 scale-[0.84] z-20"
            >
              <SealStamp label="THIÊN CƠ" subLabel="ẤN GIÁM" />
            </span>
          </div>

          {/* Nét mực ngang dưới tiêu đề (trích Nét 1 từ net-muc.webp, tô --jade, opacity 0.5) */}
          <div className="flex justify-center pt-1" aria-hidden="true">
            <span className="ink-stroke-bold block w-52 sm:w-64 h-4 bg-jade opacity-50" />
          </div>

          <p className="font-heading text-base sm:text-xl md:text-2xl italic text-moon/95 max-w-xl mx-auto tracking-[0.02em] [text-shadow:0_2px_12px_rgba(5,8,15,0.92)]">
            “Bước qua tầng sương mây đêm trăng, soi tinh bàn mệnh số, tĩnh tâm vấn quẻ cổ nhân.”
          </p>

          {/* Hai nút chính: bo góc 12px (thang 4/8px), điểm nhấn kim quang tinh tế ở nút chính, blur nhẹ chỉ dùng tại 2 nút này */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/phuong-dong/tu-vi"
              className="sword-sheen touch-target inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-spirit-gold/60 text-moon font-heading text-base sm:text-lg font-bold tracking-[0.06em] shadow-[0_8px_24px_-10px_rgba(5,8,15,0.85),inset_0_1px_0_rgba(227,199,122,0.28)] hover:border-spirit-gold/90 transition-all duration-300"
              style={{
                background:
                  'linear-gradient(180deg, rgba(32, 56, 74, 0.76) 0%, rgba(18, 27, 42, 0.66) 100%)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }}
            >
              <span>Lập Lá Số Tử Vi</span>
              <ArrowRight className="w-4 h-4 text-spirit-gold" aria-hidden="true" />
            </Link>
            <Link
              href="/phuong-dong/gieo-que"
              className="sword-sheen touch-target inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-jade/45 text-moon/95 font-heading text-base sm:text-lg font-bold tracking-[0.06em] shadow-[0_8px_22px_-10px_rgba(5,8,15,0.75),inset_0_1px_0_rgba(111,211,193,0.12)] hover:border-jade/80 transition-all duration-300"
              style={{
                backgroundColor: 'rgba(18, 27, 42, 0.55)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
              }}
            >
              <span>Gieo Quẻ Kinh Dịch</span>
              <ArrowRight className="w-4 h-4 text-jade" aria-hidden="true" />
            </Link>
          </div>

          {/* Hai liên kết phụ: chữ trần màu --moon, text-shadow tối nhẹ, ngăn cách bằng chấm "·" */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-base">
            <Link
              href="/phuong-dong/lich-van-nien"
              className="touch-target inline-flex items-center gap-2 text-moon hover:text-jade transition-colors font-medium [text-shadow:0_2px_10px_rgba(5,8,15,0.95),0_0_14px_rgba(10,15,26,0.9)]"
            >
              <span>Lịch Vạn Niên Hôm Nay</span>
              <ArrowRight className="w-4 h-4 text-jade" aria-hidden="true" />
            </Link>
            <span
              className="hidden sm:inline text-moon/65 [text-shadow:0_2px_8px_rgba(5,8,15,0.95)]"
              aria-hidden="true"
            >
              ·
            </span>
            <Link
              href="/phuong-dong/sao"
              className="touch-target inline-flex items-center gap-1.5 text-moon hover:text-jade transition-colors font-medium [text-shadow:0_2px_10px_rgba(5,8,15,0.95),0_0_14px_rgba(10,15,26,0.9)]"
            >
              <span>Thư Khố 14 Chính Tinh</span>
              <ArrowRight className="w-4 h-4 text-jade" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </HeroAtmosphere>

      {/* PHẦN THÂN ĐẠI SẢNH — Bề rộng tối đa 1200px, khoảng cách giữa các khu vực: 64px mobile, 96px desktop */}
      <div className="max-w-[1200px] mx-auto w-full px-5 sm:px-6 py-12 sm:py-16 space-y-16 lg:space-y-24">
        {/* 2. FORM TRA CỨU NHANH 3 TAB (Lập Lá Số Tử Vi | Xem Bát Tự | Gieo Quẻ Dịch) */}
        <RevealSection>
          <section
            aria-label="Tra cứu nhanh 3 công cụ cốt lõi"
            className="relative overflow-hidden"
          >
            <VerticalHanWatermark han="命" />
            <div className="relative z-10 mb-8 sm:mb-10">
              <HorizontalScrollBanner
                eyebrow="Tinh bàn mệnh số · Tĩnh tâm vấn quẻ"
                title="Bàn Tra Cứu Nhanh Tử Vi · Bát Tự · Kinh Dịch"
                subtitle="Hỗ trợ cả Dương lịch và Âm lịch (kiểm tra tháng nhuận 1900–2100)"
              />
            </div>

            <div className="relative z-10">
              <EastQuickForm />
            </div>
          </section>
        </RevealSection>

        {/* 3. KHỐI LỊCH PHÁP & 4 LỚP HIỆU CHỈNH (Hiện nội dung kiểu mực loang 700ms) */}
        <InkBloomReveal>
          <div className="relative overflow-hidden">
            <InkDivider className="mb-8 sm:mb-10" />
            <VerticalHanWatermark han="曆" />
            <div className="relative z-10">
              <SolarTermsCalibration />
            </div>
          </div>
        </InkBloomReveal>

        {/* 4. DÃY 12 CON GIÁP (4 cột Desktop, 2 cột Mobile) — Dùng SectionHeader thống nhất */}
        <section
          aria-label="Mười Hai Con Giáp"
          className="relative overflow-hidden"
        >
          <InkDivider className="mb-8 sm:mb-10" />
          <SectionHeader
            eyebrow="Thập nhị sinh tiếu · Thập Nhị Địa Chi"
            title="12 Con Giáp & Bản Khí Ngũ Hành"
            actionHref="/phuong-dong/con-giap"
            actionLabel="Xem tổng quan Tam Hợp & 12 Địa Chi"
            hanWatermark="生肖"
          />

          <div className="relative z-10">
            <ZodiacGrid12 zodiacSlices={zodiacSlices} />
          </div>
        </section>

        {/* Điểm nhấn chuyển mục: Chòm Bắc Đẩu Thất Tinh nối nét */}
        <BigDipperConstellation />

        {/* Khối liên kết thư khố 14 Chính Tinh & 64 Quẻ Kinh Dịch (cuộn trục mở dọc + ngọc bài kiếm quang) */}
        <section
          aria-label="Thư khố Chính Tinh và Kinh Dịch"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <ScrollUnrollCard className="relative">
            <div className="relative space-y-4 antique-book-columns">
              <LacquerCorners />
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-1">
                <div className="space-y-1">
                  <p className="tcc-eyebrow">
                    Cổ Thư Tinh Diệu
                  </p>
                  <h2 className="type-h2 font-bold text-moon">
                    14 Chính Tinh Tử Vi
                  </h2>
                </div>
                <Link
                  href="/phuong-dong/sao"
                  className="text-xs sm:text-sm font-medium text-jade hover:underline underline-offset-4 shrink-0"
                >
                  Xem cả 14 sao →
                </Link>
              </div>
              <OrnateDivider />

              <p className="type-body reading-measure text-text-muted">
                Tra cứu khí tượng, vai trò tại 12 cung và dấu triện độ sáng{' '}
                <strong className="text-moon">Miếu · Vượng · Đắc · Bình · Hãm</strong> của
                từng chính tinh thuộc Bắc Đẩu, Nam Đẩu và Trung Thiên.
              </p>

              <div className="flex flex-wrap gap-3">
                {featuredStars.map((star) => (
                  <Link
                    key={star.slug}
                    href={`/phuong-dong/sao/${star.slug}`}
                    className="jade-tile sword-sheen touch-target inline-flex items-center px-4 py-2 text-xs sm:text-sm font-medium text-moon"
                  >
                    Sao {star.name}
                  </Link>
                ))}
              </div>
            </div>
          </ScrollUnrollCard>

          <ScrollUnrollCard className="relative">
            <div className="relative space-y-4">
              <LacquerCorners />
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-1">
                <div className="space-y-1">
                  <p className="tcc-eyebrow">
                    Chu Dịch Lục Thập Tứ Quái
                  </p>
                  <h2 className="type-h2 font-bold text-moon">
                    64 Quẻ Kinh Dịch
                  </h2>
                </div>
                <Link
                  href="/phuong-dong/gieo-que"
                  className="text-xs sm:text-sm font-medium text-jade hover:underline underline-offset-4 shrink-0"
                >
                  Mở bàn gieo xu →
                </Link>
              </div>
              <OrnateDivider />

              <div className="grid grid-cols-2 gap-3">
                {featuredHexagrams.slice(0, 6).map((hex) => (
                  <Link
                    key={hex.slug}
                    href={`/phuong-dong/que/${hex.slug}`}
                    className="jade-tile sword-sheen touch-target p-3 space-y-1"
                  >
                    <p className="font-body text-xs uppercase tracking-wider text-jade font-semibold">
                      Quẻ {hex.number}
                    </p>
                    <p className="font-heading text-base font-bold text-moon">
                      {hex.fullName}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </ScrollUnrollCard>
        </section>
      </div>
    </div>
  );
}
