'use client';

import dynamic from 'next/dynamic';

const AstrolabeSvg = dynamic(
  () => import('@/components/west/AstrolabeSvg').then((mod) => mod.AstrolabeSvg),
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

export function WestHeroAstrolabe() {
  return (
    <div className="flex items-center justify-center">
      <AstrolabeSvg className="w-[260px] h-[260px] sm:w-[310px] sm:h-[310px]" />
    </div>
  );
}
