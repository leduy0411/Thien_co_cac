import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LichVanNienClient } from '@/components/east/LichVanNienClient';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { OrnateDivider } from '@/components/ornaments/AntiqueOrnaments';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Lịch Vạn Niên Âm – Dương Việt Nam',
  description:
    'Tra cứu Lịch Vạn Niên Âm – Dương chuẩn giờ Việt Nam theo thuật toán Hồ Ngọc Đức, đổi ngày hai chiều, xem Can Chi ngày giờ, 24 Tiết Khí và Giờ Hoàng Đạo.',
  alternates: {
    canonical: '/phuong-dong/lich-van-nien',
  },
};

export default function LichVanNienPage() {
  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Lịch Vạn Niên Âm – Dương Việt Nam — Thiên Cơ Các',
          description:
            'Đối chiếu lịch Âm – Dương Hồ Ngọc Đức, Can Chi ngày giờ, Tiết Khí và Giờ Hoàng Đạo.',
          path: '/phuong-dong/lich-van-nien',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Đông', path: '/phuong-dong' },
          { name: 'Lịch Vạn Niên', path: '/phuong-dong/lich-van-nien' },
        ])}
      />
      <header className="relative overflow-hidden pb-6 space-y-2">
        <VerticalHanWatermark han="曆" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-jade font-semibold">
              Nhật nguyệt tiết khí · Lịch Pháp Phương Đông
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-[0.06em] text-moon">
              Lịch Vạn Niên Âm – Dương
            </h1>
            <p className="text-base text-text-muted max-w-2xl leading-[1.7]">
              Đối chiếu lịch Âm – Dương giai đoạn 1900–2100 theo điểm Sóc và Trung khí thực, tra
              Can Chi ngày tháng và sáu khung Giờ Hoàng Đạo.
            </p>
          </div>
        </div>
        <OrnateDivider className="pt-3" />
      </header>

      <Suspense
        fallback={
          <div className="rounded border border-metal/40 bg-bg-elevated p-8 text-center text-sm text-text-muted">
            Đang mở cuộn Lịch Vạn Niên...
          </div>
        }
      >
        <LichVanNienClient />
      </Suspense>
    </section>
  );
}
