import Link from 'next/link';
import type { SignCardSlice } from '@/lib/west-data';
import { SignGlyphSvg } from '@/components/west/AstroGlyphs';
import { WEST_ELEMENT_LABELS } from '@/components/west/WestChartPrimitives';

export function SignGrid12({ signs }: { signs: readonly SignCardSlice[] }) {
  return (
    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
      {signs.map((s) => (
        <Link
          key={s.slug}
          href={`/phuong-tay/cung/${s.slug}`}
          className="touch-target snap-start shrink-0 w-[166px] sm:w-[180px] lg:w-auto rounded border border-metal/45 bg-bg-elevated p-4 flex flex-col justify-between gap-3 antique-hover-lift hover:border-metal"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-metal/70 bg-bg text-metal">
              <SignGlyphSvg sign={s.id} className="w-5 h-5" />
            </span>
            <span className="px-2 py-0.5 rounded bg-accent-primary text-on-accent-primary text-[11px] font-medium">
              {WEST_ELEMENT_LABELS[s.element].replace('Nguyên tố ', '')}
            </span>
          </div>

          <div>
            <h3 className="font-heading text-xl font-bold text-surface-text leading-snug">
              {s.nameVi}
            </h3>
            <p className="font-ritual text-[11px] text-metal tracking-wider uppercase">
              {s.nameLatin}
            </p>
          </div>

          <p className="text-[11px] text-text-muted border-t border-metal/20 pt-2">
            {s.dateRangeLabel}
          </p>
        </Link>
      ))}
    </div>
  );
}
