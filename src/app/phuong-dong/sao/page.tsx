import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllStars14 } from '@/lib/east-data';
import { DIA_CHI } from '@/lib/engines/can-chi';
import { getMajorStarBrightnessByChi } from '@/lib/engines/tu-vi-engine';
import {
  BrightnessSealStamp,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';
import { BigDipperConstellation } from '@/components/east/BigDipperConstellation';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { OrnateDivider } from '@/components/ornaments/AntiqueOrnaments';
import { InkBloomReveal } from '@/components/motion/InkBloomReveal';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: '14 Chính Tinh Tử Vi Đẩu Số — Cổ Thư Đóng Dấu Độ Sáng',
  description:
    'Tra cứu trọn bộ 14 Chính Tinh Tử Vi Đẩu Số (Chòm Bắc Đẩu, Chòm Nam Đẩu, Nhật Nguyệt Trung Thiên) với bảng độ sáng Miếu – Vượng – Đắc – Bình – Hãm qua 12 Địa Chi.',
  alternates: {
    canonical: '/phuong-dong/sao',
  },
};

const GROUP_SECTIONS = [
  {
    key: 'bac-dau' as const,
    title: 'Chòm Bắc Đẩu Tinh Hệ',
    subtitle: 'Tử Vi Đế Tinh thống lĩnh Vũ Khúc, Thiên Đồng, Liêm Trinh, Tham Lang, Phá Quân',
  },
  {
    key: 'nam-dau' as const,
    title: 'Chòm Nam Đẩu Tinh Hệ',
    subtitle: 'Thiên Phủ Lệnh Tinh hội Thiên Cơ, Thiên Tướng, Thiên Lương, Cự Môn, Thất Sát',
  },
  {
    key: 'trung-thien' as const,
    title: 'Nhật Nguyệt Trung Thiên',
    subtitle: 'Thái Dương & Thái Âm phân định quang minh ngày đêm trên Thiên Bàn',
  },
];

export default function Stars14IndexPage() {
  const allStars = getAllStars14();

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-16 lg:space-y-24">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Đại sảnh', path: '/' },
          { name: '14 Chính Tinh', path: '/phuong-dong/sao' },
        ])}
      />

      <header className="relative overflow-hidden pb-6 space-y-4">
        <VerticalHanWatermark han="命" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-jade font-semibold">
              Thập tứ tinh diệu · Tinh Bàn Mệnh Số
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-[0.06em] text-moon">
              14 Chính Tinh &amp; Ấn Độ Sáng
            </h1>
            <p className="text-base text-text-muted max-w-2xl leading-[1.7]">
              Mỗi chính tinh được trình bày trên trang giấy tuyên kẻ cột dọc, đóng dấu triện độ
              sáng <strong className="text-moon">Miếu · Vượng · Đắc · Bình · Hãm</strong> tại các
              cung trọng yếu.
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <CinnabarSealStamp label="THẬP TỨ" subLabel="CHÍNH TINH" />
          </div>
        </div>
        <OrnateDivider className="pt-2" />
      </header>

      {/* Điểm nhấn Chòm Bắc Đẩu Thất Tinh nối nét */}
      <BigDipperConstellation />

      {GROUP_SECTIONS.map((group) => {
        const stars = allStars.filter((s) => s.group === group.key);
        return (
          <InkBloomReveal key={group.key}>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8 sm:mb-10">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.24em] text-jade font-semibold">
                    Hệ Sao Chính Tinh
                  </p>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[0.04em] text-moon">
                    {group.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-text-muted">{group.subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stars.map((star, sIdx) => {
                  const brightness = getMajorStarBrightnessByChi(star.slug);
                  // Lấy 4 cung Tứ Sinh (Dần=2, Tỵ=5, Thân=8, Hợi=11) + Tý(0), Ngọ(6) làm 6 cột đại diện trên thẻ sách cổ
                  const sampleChiIndices = [0, 2, 5, 6, 8, 11] as const;

                  return (
                    <Link
                      key={star.slug}
                      href={`/phuong-dong/sao/${star.slug}`}
                      className="jade-tile sword-sheen p-5 space-y-4 antique-book-columns flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-heading text-2xl font-bold text-moon">
                              Sao {star.name}
                            </h3>
                            <p className="text-xs text-jade font-medium">
                              {star.archetype}
                            </p>
                          </div>

                          <span className="px-2.5 py-0.5 rounded-md border border-jade/35 bg-jade-deep/40 text-moon text-xs font-medium shrink-0">
                            {NGU_HANH_LABELS[star.element]}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-text-muted leading-relaxed line-clamp-3">
                          {star.summary}
                        </p>
                      </div>

                      {brightness ? (
                        <div className="space-y-1.5 pt-2.5 border-t border-jade/16">
                          <p className="text-[11px] uppercase tracking-[0.12em] text-jade/90">
                            Độ sáng tiêu biểu (Tý · Dần · Tỵ · Ngọ · Thân · Hợi)
                          </p>
                          <div className="grid grid-cols-6 border border-jade/18 rounded-lg overflow-hidden bg-bg/90 divide-x divide-jade/14">
                            {sampleChiIndices.map((chiIdx, colIdx) => (
                              <div
                                key={chiIdx}
                                className="py-2 px-1 flex flex-col items-center gap-1.5"
                              >
                                <span className="text-[11px] font-heading font-semibold text-moon">
                                  {DIA_CHI[chiIdx]}
                                </span>
                                <BrightnessSealStamp
                                  code={brightness[chiIdx]}
                                  delayMs={(sIdx * 6 + colIdx) * 35}
                                  compact
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          </InkBloomReveal>
        );
      })}
    </section>
  );
}
