import type { Metadata } from 'next';
import Link from 'next/link';
import { getZodiacCardSlices } from '@/lib/east-data';
import { ZodiacGrid12 } from '@/components/east/ZodiacGrid12';
import { CinnabarSealStamp } from '@/components/east/EastScrollPrimitives';
import { BigDipperConstellation } from '@/components/east/BigDipperConstellation';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import {
  LacquerCorners,
  OrnateDivider,
} from '@/components/ornaments/AntiqueOrnaments';
import { HorizontalScrollBanner } from '@/components/east/HorizontalScrollBanner';
import { InkBloomReveal } from '@/components/motion/InkBloomReveal';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: '12 Con Giáp Đông Phương — Địa Chi, Ngũ Hành, Tam Hợp & Lục Hợp',
  description:
    'Tra cứu 12 Con Giáp (Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ, Mùi, Thân, Dậu, Tuất, Hợi): bản khí Ngũ Hành, khung canh giờ, bộ Tam Hợp và Lục Hợp.',
  alternates: {
    canonical: '/phuong-dong/con-giap',
  },
};

const TAM_HOP_GROUPS = [
  {
    name: 'Tam Hợp Thủy Cục',
    members: 'Thân · Tý · Thìn',
    trait: 'Trí tuệ linh hoạt, mưu lược sâu sắc và khả năng thích ứng trước biến cuộc.',
  },
  {
    name: 'Tam Hợp Mộc Cục',
    members: 'Hợi · Mão · Mùi',
    trait: 'Nhân hòa, tinh tế, trọng tình nghĩa và bền bỉ bồi đắp nền tảng dài lâu.',
  },
  {
    name: 'Tam Hợp Hỏa Cục',
    members: 'Dần · Ngọ · Tuất',
    trait: 'Nhiệt huyết chính trực, dám dẫn đầu và hành động quyết đoán.',
  },
  {
    name: 'Tam Hợp Kim Cục',
    members: 'Tỵ · Dậu · Sửu',
    trait: 'Kỷ cương, sắc bén, kiên định mục tiêu và cẩn trọng trong thực thi.',
  },
] as const;

export default function Zodiac12IndexPage() {
  const zodiacSlices = getZodiacCardSlices();

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-16 lg:space-y-24">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Đại sảnh', path: '/' },
          { name: '12 Con Giáp', path: '/phuong-dong/con-giap' },
        ])}
      />

      <header className="relative overflow-hidden pb-4 space-y-4">
        <VerticalHanWatermark han="生肖" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <HorizontalScrollBanner
            as="h1"
            eyebrow="Thập nhị sinh tiếu · Thập Nhị Địa Chi"
            title="12 Con Giáp & Chu Kỳ Địa Chi"
            subtitle="Hồ sơ Ngũ Hành bản khí, khung canh giờ & mạng lưới Tam Hợp – Lục Hợp – Tứ Hành Xung"
            className="flex-1"
          />

          <div className="hidden sm:flex items-center shrink-0">
            <CinnabarSealStamp label="THẬP NHỊ" subLabel="ĐỊA CHI" />
          </div>
        </div>
        <OrnateDivider className="pt-1" />
      </header>

      <ZodiacGrid12 zodiacSlices={zodiacSlices} />

      <InkBloomReveal>
        <div className="relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8 sm:mb-10">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.24em] text-jade font-semibold">
                Tứ Cục Ngũ Hành · Hội Khí Địa Chi
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[0.04em] text-moon">
                Bốn Cục Tam Hợp Trong 12 Địa Chi
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TAM_HOP_GROUPS.map((g) => (
              <div
                key={g.name}
                className="jade-tile sword-sheen relative p-5 space-y-2 overflow-hidden"
              >
                <LacquerCorners />
                <div className="relative z-[1] flex items-center justify-between gap-2">
                  <h3 className="font-heading text-xl font-bold text-jade">
                    {g.name}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded bg-jade-deep text-on-accent-secondary text-xs font-semibold">
                    {g.members}
                  </span>
                </div>
                <p className="relative z-[1] text-xs sm:text-sm text-text-muted leading-relaxed">
                  {g.trait}
                </p>
              </div>
            ))}
          </div>
        </div>
      </InkBloomReveal>

      <div>
        <BigDipperConstellation />

        <div className="mt-10 md:mt-14 flex flex-wrap items-center justify-between gap-3 ink-card p-5">
          <div className="space-y-1">
            <h2 className="font-heading text-xl font-bold text-moon">
              Muốn lập lá số chi tiết theo đủ Năm – Tháng – Ngày – Giờ sinh?
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Tuổi con giáp chỉ mới phản ánh Địa Chi của Năm sinh; hãy lập Tử Vi hoặc Bát Tự để xét trọn Tứ Trụ.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/phuong-dong/tu-vi"
              className="jade-plaque-btn sword-sheen touch-target inline-flex items-center px-4 py-2 text-xs sm:text-sm font-medium"
            >
              Lập Lá Số Tử Vi
            </Link>
            <Link
              href="/phuong-dong/bat-tu"
              className="jade-tile sword-sheen touch-target inline-flex items-center px-4 py-2 text-moon text-xs sm:text-sm font-medium"
            >
              Xem Bát Tự Tứ Trụ
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
