import React from 'react';
import type { WestElement, WestModality } from '@/lib/west-data';
import { CartoucheCornerSvg } from '@/components/ornaments/AntiqueOrnaments';

export const WEST_ELEMENT_LABELS: Record<WestElement, string> = {
  fire: 'Nguyên tố Hỏa',
  earth: 'Nguyên tố Thổ',
  air: 'Nguyên tố Khí',
  water: 'Nguyên tố Thủy',
};

export const WEST_MODALITY_LABELS: Record<WestModality, string> = {
  cardinal: 'Khởi Xướng (Cardinal)',
  fixed: 'Kiên Định (Fixed)',
  mutable: 'Linh Hoạt (Mutable)',
};

/**
 * Dấu sáp đỏ ép xuống góc thẻ kết quả Phương Tây.
 */
export function WaxSealStamp({
  topText = 'ASTRUM',
  bottomText = 'SIGILLUM',
}: {
  topText?: string;
  bottomText?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="inline-flex items-center justify-center w-16 h-16 rounded-full border-2 border-metal bg-accent-secondary text-on-accent-secondary select-none shrink-0"
    >
      <span className="w-[54px] h-[54px] rounded-full border border-metal/75 flex flex-col items-center justify-center leading-tight text-center">
        <span className="font-ritual text-[9px] font-bold tracking-wider">
          {topText}
        </span>
        <span className="font-ritual text-[8px] tracking-widest opacity-90">
          {bottomText}
        </span>
      </span>
    </div>
  );
}

/**
 * Tờ bản đồ giấy da gấp trải ra một lần cho kết quả Phương Tây.
 */
export function FoldedMapCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`animate-reveal-once relative rounded border border-metal/55 bg-bg-elevated p-5 sm:p-7 ${className}`}
    >
      <CartoucheCornerSvg className="pointer-events-none absolute top-2.5 left-2.5 w-6 h-6 text-metal opacity-65" />
      <CartoucheCornerSvg className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 text-metal opacity-65 scale-x-[-1]" />
      <CartoucheCornerSvg className="pointer-events-none absolute bottom-2.5 left-2.5 w-6 h-6 text-metal opacity-65 scale-y-[-1]" />
      <CartoucheCornerSvg className="pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 text-metal opacity-65 scale-[-1]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
