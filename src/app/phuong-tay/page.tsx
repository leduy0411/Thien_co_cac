import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllPlaces, getSignCardSlices } from '@/lib/west-data';
import { CartoucheCornerSvg, CompassRoseSvg } from '@/components/ornaments/AntiqueOrnaments';
import { WestHeroAstrolabe } from '@/components/west/WestHeroAstrolabe';
import { WestQuickForm } from '@/components/west/WestQuickForm';
import { SignGrid12 } from '@/components/west/SignGrid12';

export const metadata: Metadata = {
  title: 'Phân Khu Chiêm Tinh Phương Tây — Bản Đồ Sao, Hợp Đôi & Lịch Thiên Văn',
  description:
    'Lập Bản Đồ Sao Natal Chart 10 thiên thể & 12 Nhà chuẩn múi giờ DST, đối chiếu Hợp Đôi Synastry, theo dõi pha Trăng & Nghịch Hành.',
  alternates: {
    canonical: '/phuong-tay',
  },
};

export default function WestRealmHubPage() {
  const places = getAllPlaces();
  const signs = getSignCardSlices();

  return (
    <section className="px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero Astrolabe + Form nhanh */}
        <div className="relative rounded border border-metal/55 bg-bg-elevated p-5 sm:p-8 lg:p-10">
          <CartoucheCornerSvg className="pointer-events-none absolute top-3 left-3 w-7 h-7 text-metal opacity-65" />
          <CartoucheCornerSvg className="pointer-events-none absolute top-3 right-3 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
          <CartoucheCornerSvg className="pointer-events-none absolute bottom-3 left-3 w-7 h-7 text-metal opacity-65 scale-y-[-1]" />
          <CartoucheCornerSvg className="pointer-events-none absolute bottom-3 right-3 w-7 h-7 text-metal opacity-65 scale-[-1]" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
              <WestHeroAstrolabe />
              <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
                ASTROLOGIA · CELESTIAL ATLAS
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text leading-tight">
                Sảnh Bản Đồ Tinh Cầu Phương Tây
              </h1>
              <div className="flex items-center justify-center gap-3 text-metal">
                <span className="h-px w-12 bg-metal/45" />
                <CompassRoseSvg className="w-5 h-5" />
                <span className="h-px w-12 bg-metal/45" />
              </div>
              <p className="text-sm text-text-muted max-w-md leading-relaxed">
                Tính vị trí 10 thiên thể, Cung Mọc, Thiên Đỉnh và 12 Nhà từ giờ sao địa phương với
                xử lý giờ mùa hè DST chính xác theo lịch sử IANA.
              </p>
            </div>

            <div className="lg:col-span-7">
              <WestQuickForm places={places} signs={signs} />
            </div>
          </div>
        </div>

        {/* 3 công cụ Phương Tây */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/phuong-tay/ban-do-sao"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="font-ritual text-xs uppercase tracking-wider text-metal">
                NATAL CHART · BIG 3
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Bản Đồ Sao Cá Nhân
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Thẻ Mặt Trời, Mặt Trăng, Cung Mọc cùng đồ hình 12 Nhà (Whole Sign / Placidus) và
                phát hiện hành tinh đổi cung khi thiếu giờ sinh.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-accent-text">
              <span>Mở Bản Đồ Sao</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/phuong-tay/hop-doi"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="font-ritual text-xs uppercase tracking-wider text-metal">
                SYNASTRY ASPECTS
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Hợp Đôi Bản Đồ Sao
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Đối chiếu góc chiếu giao thoa giữa hai bản đồ sao cá nhân và cân bằng bốn nguyên tố
                Hỏa – Thổ – Khí – Thủy.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-accent-text">
              <span>Mở Hợp Đôi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/phuong-tay/lich-thien-van"
            className="rounded border border-metal/45 bg-bg-elevated p-6 flex flex-col justify-between gap-4 antique-hover-lift hover:border-metal"
          >
            <div className="space-y-2">
              <span className="font-ritual text-xs uppercase tracking-wider text-metal">
                EPHEMERIS · RETROGRADE
              </span>
              <h2 className="font-heading text-2xl font-bold text-surface-text">
                Lịch Thiên Văn
              </h2>
              <p className="text-sm text-text-muted leading-relaxed">
                Theo dõi các mốc Sóc – Vọng – Huyền của Mặt Trăng, hành tinh đang nghịch hành và tọa
                độ Hoàng Đạo trong tháng.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-accent-text">
              <span>Mở Lịch Thiên Văn</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* 12 Cung Hoàng Đạo */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-metal/35 pb-3">
            <div>
              <p className="font-ritual text-xs uppercase tracking-widest text-metal">
                DUODECIM SIGNA ZODIACI
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                Mười Hai Cung Hoàng Đạo
              </h2>
            </div>
            <p className="text-xs text-text-muted">
              Vuốt ngang trên di động để xem trọn 12 cung
            </p>
          </div>

          <SignGrid12 signs={signs} />
        </div>

        <p className="text-xs text-text-muted text-center pt-2">
          Nội dung mang tính giải trí, tham khảo.
        </p>
      </div>
    </section>
  );
}
