import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TuViClient } from '@/components/east/TuViClient';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { OrnateDivider } from '@/components/ornaments/AntiqueOrnaments';
import { HorizontalScrollBanner } from '@/components/east/HorizontalScrollBanner';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Lập Lá Số Tử Vi Đẩu Số 12 Cung Việt Nam',
  description:
    'An 12 cung Thiên Bàn, 14 chính tinh, phụ tinh cơ bản, Đại Hạn, Tuần, Triệt và Tứ Hóa theo truyền thống Việt Nam.',
  alternates: {
    canonical: '/phuong-dong/tu-vi',
  },
};

export default function TuViPage() {
  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Lập Lá Số Tử Vi Đẩu Số — Thiên Cơ Các',
          description:
            'An 12 cung Thiên Bàn, 14 chính tinh, phụ tinh, Đại Hạn, Tuần, Triệt và Tứ Hóa.',
          path: '/phuong-dong/tu-vi',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Đông', path: '/phuong-dong' },
          { name: 'Tử Vi', path: '/phuong-dong/tu-vi' },
        ])}
      />
      <header className="relative overflow-hidden pb-4 space-y-4">
        <VerticalHanWatermark han="命" />
        <div className="relative z-10">
          <HorizontalScrollBanner
            as="h1"
            eyebrow="Tinh bàn mệnh số · Tử Vi Đẩu Số"
            title="Lập Lá Số Tử Vi"
            subtitle="Đổi năm mùng 1 Tết Âm lịch · An 14 Chính Tinh, Tứ Hóa, Đại Hạn, Tuần – Triệt & Tam Hợp"
          />
        </div>
        <OrnateDivider className="pt-1" />
      </header>

      <Suspense
        fallback={
          <div className="rounded border border-metal/40 bg-bg-elevated p-8 text-center text-sm text-text-muted">
            Đang an sao Thiên Bàn Tử Vi...
          </div>
        }
      >
        <TuViClient />
      </Suspense>
    </section>
  );
}
