import { Suspense } from 'react';
import type { Metadata } from 'next';
import { BatTuClient } from '@/components/east/BatTuClient';
import { SolarTermsCalibration } from '@/components/east/SolarTermsCalibration';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';
import { OrnateDivider } from '@/components/ornaments/AntiqueOrnaments';
import { HorizontalScrollBanner } from '@/components/east/HorizontalScrollBanner';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Lập Lá Số Bát Tự Tứ Trụ Theo 12 Tiết Khí',
  description:
    'Tính toán Tứ Trụ Năm – Tháng – Ngày – Giờ chuẩn điểm Lập Xuân và 12 Tiết Khí bằng dữ liệu thiên văn, thống kê Ngũ Hành và hỗ trợ Giờ Dạ Tý.',
  alternates: {
    canonical: '/phuong-dong/bat-tu',
  },
};

export default function BatTuPage() {
  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'Lập Lá Số Bát Tự Tứ Trụ — Thiên Cơ Các',
          description:
            'Tính Tứ Trụ chuẩn Lập Xuân & 12 Tiết Khí, cân bằng Ngũ Hành và Giờ Dạ Tý.',
          path: '/phuong-dong/bat-tu',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Phương Đông', path: '/phuong-dong' },
          { name: 'Bát Tự', path: '/phuong-dong/bat-tu' },
        ])}
      />
      <header className="relative overflow-hidden pb-4 space-y-4">
        <VerticalHanWatermark han="八字" />
        <div className="relative z-10">
          <HorizontalScrollBanner
            as="h1"
            eyebrow="Tứ trụ tạo hóa · Chuẩn 24 Tiết Khí"
            title="Lập Lá Số Bát Tự"
            subtitle="Đổi năm tại Lập Xuân (315°) & đổi tháng theo 12 Tiết · Hỗ trợ Giờ Dạ Tý và không rõ giờ sinh"
          />
        </div>
        <OrnateDivider className="pt-1" />
      </header>

      <Suspense
        fallback={
          <div className="rounded border border-metal/40 bg-bg-elevated p-8 text-center text-sm text-text-muted">
            Đang mở cuộn Tứ Trụ Bát Tự...
          </div>
        }
      >
        <BatTuClient />
      </Suspense>

      {/* Vòng 24 Tiết Khí đồng bộ 4 Thẻ Hiệu Chỉnh Lịch Pháp */}
      <SolarTermsCalibration compact />
    </section>
  );
}
