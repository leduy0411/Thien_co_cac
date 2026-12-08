import type { Metadata } from 'next';
import { getAllPlaces } from '@/lib/west-data';
import { HopDoiClient } from '@/components/west/HopDoiClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Hợp Đôi Bản Đồ Sao (Synastry Aspects)',
  description:
    'Đối chiếu góc chiếu giao thoa giữa hai bản đồ sao cá nhân theo ngày, giờ, tọa độ và múi giờ DST.',
  alternates: {
    canonical: '/phuong-tay/hop-doi',
  },
};

export default function HopDoiPage() {
  const places = getAllPlaces();

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Hợp Đôi Bản Đồ Sao (Synastry) — Thiên Cơ Các',
          description:
            'Đối chiếu góc chiếu giao thoa giữa hai bản đồ sao cá nhân.',
          path: '/phuong-tay/hop-doi',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Tây', path: '/phuong-tay' },
          { name: 'Hợp Đôi', path: '/phuong-tay/hop-doi' },
        ])}
      />
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
          SYNASTRY CHART · COMPATIBILITY
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Đối Chiếu Hợp Đôi Bản Đồ Sao
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Tính các góc chiếu Trùng tụ, Lục hợp, Tam hợp, Vuông góc và Đối xung giữa hành tinh của
          hai lá số cá nhân.
        </p>
      </header>

      <HopDoiClient places={places} />
    </section>
  );
}
