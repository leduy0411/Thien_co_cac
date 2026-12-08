import { Suspense } from 'react';
import type { Metadata } from 'next';
import { BatTuClient } from '@/components/east/BatTuClient';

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
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal font-medium">
          Tứ Trụ Mệnh Lý · Chuẩn Tiết Khí
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Lập Lá Số Bát Tự Tứ Trụ
        </h1>
        <p className="text-sm sm:text-base text-text-muted max-w-2xl">
          Đổi năm chính xác tại Lập Xuân (315°) và đổi tháng theo 12 Tiết; hỗ trợ chọn quy ước
          Giờ Dạ Tý và không rõ giờ sinh.
        </p>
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
    </section>
  );
}
