import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CartoucheCornerSvg, CompassRoseSvg } from '@/components/ornaments/AntiqueOrnaments';

export const metadata: Metadata = {
  title: 'Phân Khu Chiêm Tinh Phương Tây',
  description:
    'Sảnh tra cứu Bản Đồ Sao Natal Chart, Big 3, Hợp Đôi Synastry, Lịch Thiên Văn và 12 Cung Hoàng Đạo.',
  alternates: {
    canonical: '/phuong-tay',
  },
};

const WEST_MODULES = [
  {
    id: 'ban-do-sao',
    title: 'Bản Đồ Sao Cá Nhân (Natal Chart)',
    stage: 'Mở ở Giai đoạn 5',
    summary: 'Tính chính xác kinh độ 10 thiên thể, Ascendant, MC và 12 Nhà (Whole Sign / Placidus) cùng thẻ Big 3.',
  },
  {
    id: 'hop-doi',
    title: 'Tương Hợp Đôi Lứa (Synastry)',
    stage: 'Mở ở Giai đoạn 5',
    summary: 'Đối chiếu góc chiếu và nguyên tố giữa hai bản đồ sao hoặc hai cung hoàng đạo.',
  },
  {
    id: 'lich-thien-van',
    title: 'Lịch Thiên Văn & Nghịch Hành',
    stage: 'Mở ở Giai đoạn 5',
    summary: 'Theo dõi pha Mặt Trăng, thời điểm hành tinh nghịch hành và dịch chuyển qua các cung.',
  },
  {
    id: 'muoi-hai-cung',
    title: 'Thư Viện 12 Cung Hoàng Đạo',
    stage: 'Mở ở Giai đoạn 5',
    summary: 'Hồ sơ nguyên tố, phẩm chất, hành tinh chủ quản với bộ glyph SVG khắc nét cổ điển.',
  },
] as const;

export default function WestRealmHubPage() {
  return (
    <section data-theme="west" className="flex-1 bg-bg text-surface-text px-4 sm:px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="relative rounded border border-metal/55 bg-bg-elevated p-6 sm:p-10 text-center space-y-3">
          <CartoucheCornerSvg className="absolute top-3 left-3 w-7 h-7 text-metal opacity-65" />
          <CartoucheCornerSvg className="absolute top-3 right-3 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
          <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
            ASTROLOGIA · CELESTIAL ATLAS
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
            Sảnh Bản Đồ Tinh Cầu Phương Tây
          </h1>
          <div className="flex items-center justify-center gap-3 text-metal">
            <span className="h-px w-14 bg-metal/45" />
            <CompassRoseSvg className="w-5 h-5" />
            <span className="h-px w-14 bg-metal/45" />
          </div>
          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
            Khung giao diện chàm đêm – giấy da – đồng thau đã sẵn sàng. Toàn bộ biểu đồ và công cụ
            chiêm tinh sẽ được tích hợp ở Giai đoạn 5.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WEST_MODULES.map((mod) => (
            <article
              key={mod.id}
              id={mod.id}
              className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-surface-text">
                  {mod.title}
                </h2>
                <span className="px-2.5 py-0.5 rounded bg-accent-primary text-on-accent-primary text-xs font-medium">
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
