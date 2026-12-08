import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllPlaces } from '@/lib/west-data';
import { BanDoSaoClient } from '@/components/west/BanDoSaoClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Lập Bản Đồ Sao Cá Nhân (Natal Chart & Big 3)',
  description:
    'Tính 10 thiên thể, Cung Mọc Ascendant, Thiên Đỉnh MC và 12 Nhà (Whole Sign / Placidus) chuẩn múi giờ DST lịch sử theo tọa độ nơi sinh.',
  alternates: {
    canonical: '/phuong-tay/ban-do-sao',
  },
};

export default function BanDoSaoPage() {
  const places = getAllPlaces();

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Lập Bản Đồ Sao Cá Nhân (Natal Chart) — Thiên Cơ Các',
          description:
            'Tính 10 thiên thể, Cung Mọc, Thiên Đỉnh và 12 Nhà chuẩn múi giờ DST.',
          path: '/phuong-tay/ban-do-sao',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Tây', path: '/phuong-tay' },
          { name: 'Bản Đồ Sao', path: '/phuong-tay/ban-do-sao' },
        ])}
      />
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
          NATAL ASTROLOGIA · BIG 3
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Lập Bản Đồ Sao Cá Nhân
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Tính toán chính xác tọa độ hành tinh, Cung Mọc và 12 Nhà theo giờ sao địa phương với hỗ
          trợ DST tự động cho hơn 130 tỉnh thành và đô thị quốc tế.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded border border-metal/40 bg-bg-elevated p-8 text-center text-sm text-text-muted">
            Đang vẽ Bản Đồ Tinh Cầu...
          </div>
        }
      >
        <BanDoSaoClient places={places} />
      </Suspense>
    </section>
  );
}
