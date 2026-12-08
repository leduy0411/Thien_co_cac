import Link from 'next/link';
import type { ZodiacCardSlice } from '@/lib/east-data';
import { NGU_HANH_LABELS } from '@/components/east/EastScrollPrimitives';

const ROMAN_TWELVE = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
] as const;

/**
 * Lưới 12 Con Giáp:
 * - Desktop (lg): lưới 6×2 (`lg:grid lg:grid-cols-6`).
 * - Mobile: thanh trượt ngang `snap-x snap-mandatory` đọc rõ từ màn hình 375 px.
 * Tuyệt đối không dùng ký tự emoji con vật; dùng ấn chương đồng SVG khắc số La Mã.
 */
export function ZodiacGrid12({
  zodiacSlices,
}: {
  zodiacSlices: readonly ZodiacCardSlice[];
}) {
  return (
    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
      {zodiacSlices.map((z) => (
        <Link
          key={z.slug}
          href={`/phuong-dong/con-giap/${z.slug}`}
          className="touch-target snap-start shrink-0 w-[162px] sm:w-[178px] lg:w-auto rounded border border-metal/45 bg-bg-elevated p-4 flex flex-col justify-between gap-3 antique-hover-lift hover:border-metal"
        >
          <div className="flex items-center justify-between gap-2">
            {/* Ấn chương đồng khắc số thứ tự La Mã */}
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-metal/70 bg-bg text-metal font-ritual text-xs font-bold">
              {ROMAN_TWELVE[z.chiIndex]}
            </span>
            <span className="px-2 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-[11px] font-medium">
              {NGU_HANH_LABELS[z.element].replace('Hành ', '')}
            </span>
          </div>

          <div>
            <h3 className="font-heading text-xl font-bold text-surface-text leading-snug">
              Tuổi {z.chiName}
            </h3>
            <p className="text-xs text-metal font-medium">{z.animalName}</p>
          </div>

          <p className="text-[11px] text-text-muted border-t border-metal/20 pt-2">
            Giờ {z.chiName}: {z.hoursRange}
          </p>
        </Link>
      ))}
    </div>
  );
}
