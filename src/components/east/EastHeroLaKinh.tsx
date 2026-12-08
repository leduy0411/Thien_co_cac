'use client';

import dynamic from 'next/dynamic';

const LaKinhSvg = dynamic(
  () => import('@/components/east/LaKinhSvg').then((mod) => mod.LaKinhSvg),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] rounded-full border border-metal/35 bg-bg-elevated/40"
      />
    ),
  }
);

export function EastHeroLaKinh() {
  return (
    <div className="flex items-center justify-center">
      <LaKinhSvg className="w-[260px] h-[260px] sm:w-[310px] sm:h-[310px]" />
    </div>
  );
}
