import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TuViClient } from '@/components/east/TuViClient';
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
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal font-medium">
          Tử Vi Đẩu Số · Thập Nhị Cung
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Lập Lá Số Tử Vi Việt Nam
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Đổi năm theo mùng 1 Tết Âm lịch, tính Cục, an 14 chính tinh, phụ tinh, Đại Hạn, Tuần và
          Triệt cùng đường nối Tam Hợp – Xung Chiếu trực quan.
        </p>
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
