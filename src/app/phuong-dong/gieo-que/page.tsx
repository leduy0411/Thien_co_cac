import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getHexagramToolSlices } from '@/lib/east-data';
import { GieoQueClient } from '@/components/east/GieoQueClient';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { OrnateDivider } from '@/components/ornaments/AntiqueOrnaments';
import { HorizontalScrollBanner } from '@/components/east/HorizontalScrollBanner';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Gieo Quẻ Kinh Dịch 64 Quẻ Bằng Ba Đồng Tiền Cổ',
  description:
    'Xin quẻ Chu Dịch trực tuyến bằng ba đồng tiền cổ lỗ vuông, phân tích chi tiết Quẻ Chủ, Quẻ Hỗ, Quẻ Biến và lưu giữ liên kết chia sẻ.',
  alternates: {
    canonical: '/phuong-dong/gieo-que',
  },
};

export default function GieoQuePage() {
  const hexagramSlices = getHexagramToolSlices();

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Gieo Quẻ Kinh Dịch 64 Quẻ — Thiên Cơ Các',
          description:
            'Gieo ba đồng tiền cổ lỗ vuông, phân tích Quẻ Chủ, Quẻ Hỗ và Quẻ Biến.',
          path: '/phuong-dong/gieo-que',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Đông', path: '/phuong-dong' },
          { name: 'Gieo Quẻ', path: '/phuong-dong/gieo-que' },
        ])}
      />
      <header className="relative overflow-hidden pb-4 space-y-4">
        <VerticalHanWatermark han="卜" />
        <div className="relative z-10">
          <HorizontalScrollBanner
            as="h1"
            eyebrow="Tĩnh tâm vấn quẻ · Chu Dịch Lục Thập Tứ Quái"
            title="Gieo Quẻ Kinh Dịch"
            subtitle="Gieo ba đồng tiền cổ từ Sơ hào đến Thượng hào · Tự động suy diễn Quẻ Hỗ và Quẻ Biến"
          />
        </div>
        <OrnateDivider className="pt-1" />
      </header>

      <Suspense
        fallback={
          <div className="rounded border border-metal/40 bg-bg-elevated p-8 text-center text-sm text-text-muted">
            Đang bày bàn gieo ba đồng tiền cổ...
          </div>
        }
      >
        <GieoQueClient hexagramSlices={hexagramSlices} />
      </Suspense>
    </section>
  );
}
