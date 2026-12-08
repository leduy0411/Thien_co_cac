import type { Metadata } from 'next';
import { LichThienVanClient } from '@/components/west/LichThienVanClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Lịch Thiên Văn — Pha Trăng & Hành Tinh Nghịch Hành',
  description:
    'Theo dõi các mốc Trăng Mới, Trăng Tròn, Thượng Huyền, Hạ Huyền và trạng thái nghịch hành của các hành tinh theo từng tháng.',
  alternates: {
    canonical: '/phuong-tay/lich-thien-van',
  },
};

export default function LichThienVanPage() {
  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Lịch Thiên Văn & Nghịch Hành — Thiên Cơ Các',
          description:
            'Theo dõi các pha Trăng Sóc – Vọng và trạng thái nghịch hành các hành tinh.',
          path: '/phuong-tay/lich-thien-van',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Tây', path: '/phuong-tay' },
          { name: 'Lịch Thiên Văn', path: '/phuong-tay/lich-thien-van' },
        ])}
      />
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
          EPHEMERIS · LUNAR CYCLES
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Lịch Thiên Văn &amp; Nghịch Hành
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Tính trực tiếp chu kỳ Mặt Trăng và vận tốc biểu kiến của các hành tinh trên vòng Hoàng
          Đạo.
        </p>
      </header>

      <LichThienVanClient />
    </section>
  );
}
