import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CloudDividerSvg, FretCornerSvg } from '@/components/ornaments/AntiqueOrnaments';

export const metadata: Metadata = {
  title: 'Phân Khu Huyền Học Phương Đông',
  description:
    'Sảnh tra cứu Tử Vi, Bát Tự Tứ Trụ, Gieo Quẻ Kinh Dịch 64 quẻ, Lịch Vạn Niên và 12 Con Giáp.',
  alternates: {
    canonical: '/phuong-dong',
  },
};

const EAST_MODULES = [
  {
    id: 'lich-van-nien',
    title: 'Lịch Vạn Niên Âm – Dương',
    stage: 'Mở ở Giai đoạn 3',
    summary: 'Đối chiếu ngày Âm – Dương theo thuật toán Hồ Ngọc Đức (UTC+7), Can Chi ngày giờ và 24 Tiết Khí.',
  },
  {
    id: 'gieo-que',
    title: 'Gieo Quẻ Kinh Dịch (64 Quẻ)',
    stage: 'Mở ở Giai đoạn 3',
    summary: 'Gieo ba đồng tiền cổ lỗ vuông từng hào hoặc gieo nhanh, lập quẻ chủ, quẻ hỗ và quẻ biến.',
  },
  {
    id: 'bat-tu',
    title: 'Bát Tự Tứ Trụ',
    stage: 'Mở ở Giai đoạn 4',
    summary: 'Lập bốn trụ Năm – Tháng – Ngày – Giờ chuẩn điểm Lập Xuân và 12 Tiết, thống kê cân bằng Ngũ Hành.',
  },
  {
    id: 'tu-vi',
    title: 'Lá Số Tử Vi Đẩu Số',
    stage: 'Mở ở Giai đoạn 4',
    summary: 'An 12 cung Thiên Bàn, 14 chính tinh và phụ tinh với tùy chọn Tuần, Triệt, Tứ Hóa linh hoạt.',
  },
] as const;

export default function EastRealmHubPage() {
  return (
    <section data-theme="east" className="flex-1 bg-bg text-surface-text px-4 sm:px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="relative rounded border border-metal/55 bg-bg-elevated p-6 sm:p-10 text-center space-y-3">
          <FretCornerSvg className="absolute top-3 left-3 w-7 h-7 text-metal opacity-65" />
          <FretCornerSvg className="absolute top-3 right-3 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
          <p className="text-xs uppercase tracking-widest text-metal font-medium">
            Đông Phương Huyền Học
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
            Sảnh Mệnh Lý &amp; Lịch Pháp Cổ Truyền
          </h1>
          <CloudDividerSvg className="w-44 h-5 mx-auto text-metal" />
          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
            Khung giao diện giấy dó – mực tàu – vàng đồng đã sẵn sàng. Các công cụ tính toán chuyên sâu
            sẽ lần lượt khai mở ở Giai đoạn 2, 3 và 4.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EAST_MODULES.map((mod) => (
            <article
              key={mod.id}
              id={mod.id}
              className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-surface-text">
                  {mod.title}
                </h2>
                <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs">
                  {mod.stage}
                </span>
              </div>
              <p className="text-sm text-text-muted leading-relaxed">{mod.summary}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/"
            className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded border border-metal/60 bg-bg-elevated text-sm text-surface-text antique-hover-lift"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Trở về Cổng Chọn</span>
          </Link>
          <p className="text-xs text-text-muted">Nội dung mang tính giải trí, tham khảo.</p>
        </div>
      </div>
    </section>
  );
}
