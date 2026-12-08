import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getHexagramToolSlices } from '@/lib/east-data';
import { GieoQueClient } from '@/components/east/GieoQueClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Gieo Quẻ Kinh Dịch 64 Quẻ Bằng Ba Đồng Tiền Cổ',
  description:
    'Xin quẻ Chu Dịch trực tuyến bằng ba đồng tiền cổ lỗ vuông với nguồn ngẫu nhiên mật mã, phân tích Quẻ Chủ, Quẻ Hỗ, Quẻ Biến và chia sẻ qua đường dẫn ?q=.',
  alternates: {
    canonical: '/phuong-dong/gieo-que',
  },
};

export default function GieoQuePage() {
  const hexagramSlices = getHexagramToolSlices();

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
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
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal font-medium">
          Chu Dịch Lục Thập Tứ Quái
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Gieo Quẻ Kinh Dịch Ba Đồng Tiền Cổ
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Gieo từng hào theo đúng nghi thức từ Sơ hào đến Thượng hào hoặc gieo nhanh 6 hào, tự động
          suy diễn Quẻ Hỗ và Quẻ Biến.
        </p>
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
