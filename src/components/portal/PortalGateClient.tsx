'use client';

import React, { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RealmTheme } from '@/lib/theme-tokens';
import {
  LAST_REALM_EVENT,
  LAST_REALM_STORAGE_KEY,
  useRealmShell,
} from '@/components/shell/RealmShellProvider';
import {
  CartoucheCornerSvg,
  CloudDividerSvg,
  CompassRoseSvg,
  FretCornerSvg,
} from '@/components/ornaments/AntiqueOrnaments';

// Hiệu ứng bánh xe SVG nhiều chi tiết nạp động phía client (ssr: false) theo đặc tả mục 2
const LaKinhBackdropWheel = dynamic(
  () =>
    import('@/components/ornaments/PortalBackdropWheels').then(
      (mod) => mod.LaKinhBackdropWheel
    ),
  { ssr: false }
);

const AstrolabeBackdropWheel = dynamic(
  () =>
    import('@/components/ornaments/PortalBackdropWheels').then(
      (mod) => mod.AstrolabeBackdropWheel
    ),
  { ssr: false }
);

function subscribeLastRealm(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(LAST_REALM_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(LAST_REALM_EVENT, onStoreChange);
  };
}

function getClientLastRealm(): RealmTheme | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(LAST_REALM_STORAGE_KEY);
    return stored === 'east' || stored === 'west' ? stored : null;
  } catch {
    return null;
  }
}

function getServerLastRealm(): RealmTheme | null {
  return null;
}

const STATIC_STARS = [
  { cx: 48, cy: 42, r: 1.3, twinkle: true },
  { cx: 128, cy: 28, r: 1.0, twinkle: false },
  { cx: 214, cy: 64, r: 1.5, twinkle: true },
  { cx: 310, cy: 38, r: 1.1, twinkle: false },
  { cx: 368, cy: 88, r: 1.4, twinkle: true },
  { cx: 76, cy: 118, r: 0.9, twinkle: false },
  { cx: 284, cy: 132, r: 1.2, twinkle: false },
  { cx: 344, cy: 174, r: 1.0, twinkle: true },
] as const;

export function PortalGateClient() {
  const { navigateToRealm } = useRealmShell();
  const lastRealm = useSyncExternalStore(
    subscribeLastRealm,
    getClientLastRealm,
    getServerLastRealm
  );

  const handlePortalClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetRealm: RealmTheme,
    href: string
  ) => {
    // Giữ nguyên hành vi mặc định nếu mở tab mới (Ctrl/Cmd/Shift/Middle click)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigateToRealm(targetRealm, href);
  };

  const eastHighlighted = lastRealm === 'east';
  const westHighlighted = lastRealm === 'west';

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
      {/* ==================== NỬA PHƯƠNG ĐÔNG (50%) ==================== */}
      <article
        data-theme="east"
        className={`portal-pane-hover relative overflow-hidden bg-bg text-surface-text px-5 py-10 sm:px-10 sm:py-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-metal/45 ${
          eastHighlighted ? 'ring-2 ring-inset ring-metal' : ''
        }`}
      >
        {/* Góc lôi văn */}
        <FretCornerSvg className="pointer-events-none absolute top-3.5 left-3.5 w-7 h-7 text-metal opacity-65" />
        <FretCornerSvg className="pointer-events-none absolute top-3.5 right-3.5 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
        <FretCornerSvg className="pointer-events-none absolute bottom-3.5 left-3.5 w-7 h-7 text-metal opacity-65 scale-y-[-1]" />
        <FretCornerSvg className="pointer-events-none absolute bottom-3.5 right-3.5 w-7 h-7 text-metal opacity-65 scale-[-1]" />

        {/* La Kinh xoay chậm làm nền chìm */}
        <div className="portal-ornament-scale pointer-events-none absolute inset-0 flex items-center justify-center opacity-22">
          <LaKinhBackdropWheel className="w-[300px] h-[300px] sm:w-[370px] sm:h-[370px]" />
        </div>

        <div className="relative z-10 max-w-xl mx-auto w-full space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-metal/60 bg-bg-elevated text-xs font-medium text-metal tracking-wider uppercase">
              Đông Phương Huyền Học
            </span>
            {eastHighlighted ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium border border-metal/50">
                Lối quen lần trước
              </span>
            ) : null}
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text leading-tight">
            Thiên Văn Lịch Pháp &amp; Mệnh Lý Cổ Truyền
          </h2>

          <CloudDividerSvg className="w-40 h-5 text-metal" />

          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            Khám phá Lá Số Tử Vi, Bát Tự Tứ Trụ theo Tiết Khí chuẩn xác, Gieo Quẻ Kinh Dịch 64
            quẻ bằng đồng tiền cổ và Lịch Vạn Niên Âm – Dương đối chiếu thuật toán Hồ Ngọc Đức.
          </p>

          <ul className="grid grid-cols-2 gap-2 pt-2 text-xs sm:text-sm text-surface-text">
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Lá Số Tử Vi 12 Cung
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Bát Tự &amp; Ngũ Hành
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Gieo Quẻ Kinh Dịch
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Lịch Vạn Niên &amp; Hợp Tuổi
            </li>
          </ul>
        </div>

        <div className="relative z-10 max-w-xl mx-auto w-full pt-8">
          <Link
            href="/phuong-dong"
            onClick={(e) => handlePortalClick(e, 'east', '/phuong-dong')}
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-lg font-semibold tracking-wide antique-hover-lift"
          >
            <span>Bước Vào Phương Đông</span>
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {/* ==================== NỬA PHƯƠNG TÂY (50%) ==================== */}
      <article
        data-theme="west"
        className={`portal-pane-hover relative overflow-hidden bg-bg text-surface-text px-5 py-10 sm:px-10 sm:py-14 flex flex-col justify-between ${
          westHighlighted ? 'ring-2 ring-inset ring-metal' : ''
        }`}
      >
        {/* Bầu trời sao SVG tĩnh, chỉ vài ngôi sao nhấp nháy bằng opacity */}
        <svg
          viewBox="0 0 400 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 w-full h-56 opacity-55"
        >
          {STATIC_STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill="#d9cfb4"
              className={star.twinkle ? 'animate-star-twinkle' : undefined}
            />
          ))}
          <path
            d="M48 42L128 28L214 64L310 38"
            stroke="#b8923a"
            strokeOpacity="0.22"
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />
        </svg>

        {/* Góc Cartouche đồng thau */}
        <CartoucheCornerSvg className="pointer-events-none absolute top-3.5 left-3.5 w-7 h-7 text-metal opacity-65" />
        <CartoucheCornerSvg className="pointer-events-none absolute top-3.5 right-3.5 w-7 h-7 text-metal opacity-65 scale-x-[-1]" />
        <CartoucheCornerSvg className="pointer-events-none absolute bottom-3.5 left-3.5 w-7 h-7 text-metal opacity-65 scale-y-[-1]" />
        <CartoucheCornerSvg className="pointer-events-none absolute bottom-3.5 right-3.5 w-7 h-7 text-metal opacity-65 scale-[-1]" />

        {/* Astrolabe xoay chậm làm nền chìm */}
        <div className="portal-ornament-scale pointer-events-none absolute inset-0 flex items-center justify-center opacity-22">
          <AstrolabeBackdropWheel className="w-[300px] h-[300px] sm:w-[370px] sm:h-[370px]" />
        </div>

        <div className="relative z-10 max-w-xl mx-auto w-full space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-metal/60 bg-bg-elevated text-xs font-medium text-metal tracking-wider uppercase font-ritual">
              ASTROLOGIA · OCCIDENT
            </span>
            {westHighlighted ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium border border-metal/50">
                Lối quen lần trước
              </span>
            ) : null}
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text leading-tight">
            Bản Đồ Tinh Cầu &amp; Chiêm Tinh Học Cổ Điển
          </h2>

          <div className="flex items-center gap-3 text-metal">
            <span className="h-px w-14 bg-metal/45" />
            <CompassRoseSvg className="w-5 h-5" />
            <span className="h-px w-14 bg-metal/45" />
          </div>

          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            Thiết lập Natal Chart 10 thiên thể và 12 Nhà theo tọa độ &amp; múi giờ lịch sử
            chuẩn DST, phân tích Big 3, tương hợp Synastry và theo dõi chu kỳ nghịch hành.
          </p>

          <ul className="grid grid-cols-2 gap-2 pt-2 text-xs sm:text-sm text-surface-text">
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Bản Đồ Sao Natal (Big 3)
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Tương Hợp Đôi Lứa
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · Lịch Thiên Văn &amp; Nghịch Hành
            </li>
            <li className="px-3 py-2 rounded border border-metal/35 bg-bg-elevated/90">
              · 12 Cung Hoàng Đạo Cổ Điển
            </li>
          </ul>
        </div>

        <div className="relative z-10 max-w-xl mx-auto w-full pt-8">
          <Link
            href="/phuong-tay"
            onClick={(e) => handlePortalClick(e, 'west', '/phuong-tay')}
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-lg font-semibold tracking-wide antique-hover-lift"
          >
            <span>Bước Vào Phương Tây</span>
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}
