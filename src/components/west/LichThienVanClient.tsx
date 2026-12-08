'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  PLANET_NAMES_VI,
  ZODIAC_SIGN_NAMES_VI,
  computeAstronomicalMonthSnapshot,
} from '@/lib/engines/astrology-engine';
import { PlanetGlyphSvg, SignGlyphSvg } from '@/components/west/AstroGlyphs';
import {
  FoldedMapCard,
  WaxSealStamp,
} from '@/components/west/WestChartPrimitives';

export function LichThienVanClient() {
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(12);

  const snapshot = useMemo(
    () => computeAstronomicalMonthSnapshot(year, month),
    [month, year]
  );

  const stepMonth = (delta: -1 | 1) => {
    let nextY = year;
    let nextM = month + delta;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    if (nextY >= 1900 && nextY <= 2100) {
      setYear(nextY);
      setMonth(nextM);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded border border-metal/50 bg-bg-elevated p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Tháng trước"
            className="touch-target px-3 rounded border border-metal/50 bg-bg text-surface-text cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <h2 className="font-heading text-2xl font-bold text-surface-text px-2">
            Tháng {month} / {year}
          </h2>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Tháng sau"
            className="touch-target px-3 rounded border border-metal/50 bg-bg text-surface-text cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-text-muted">
          Pha Mặt Trăng ngày 15 (12:00 UTC):{' '}
          <strong className="font-ritual text-metal">
            {snapshot.midMonthMoonPhaseAngle.toFixed(1)}°
          </strong>
        </p>
      </div>

      <FoldedMapCard>
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-metal/35 pb-4">
            <div>
              <p className="font-ritual text-xs uppercase tracking-widest text-metal">
                EPHEMERIS · LUNAR PHASES &amp; RETROGRADE
              </p>
              <h3 className="font-heading text-2xl font-bold text-surface-text">
                Các Mốc Pha Trăng &amp; Nghịch Hành Trong Tháng
              </h3>
            </div>
            <WaxSealStamp topText="EPHEM" bottomText={`${month}/${year}`} />
          </div>

          {/* 4 pha trăng trong tháng */}
          <div className="space-y-2.5">
            <h4 className="font-heading text-lg font-bold text-metal">
              Các Mốc Pha Mặt Trăng (Giờ UTC)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {snapshot.moonQuarters.map((q) => (
                <div
                  key={q.utcIso}
                  className="rounded border border-metal/40 bg-bg p-3.5 space-y-1"
                >
                  <p className="text-xs font-medium text-accent-text">{q.nameVi}</p>
                  <p className="font-ritual text-sm text-surface-text font-semibold">
                    {q.utcIso.slice(0, 10)}
                  </p>
                  <p className="text-[11px] text-text-muted">
                    {q.utcIso.slice(11, 16)} UTC
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tọa độ 10 thiên thể giữa tháng + Nghịch hành */}
          <div className="space-y-2.5">
            <h4 className="font-heading text-lg font-bold text-metal">
              Vị Trí 10 Thiên Thể (Ngày 15/{month}/{year} · 12:00 UTC)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {snapshot.midMonthPlanets.map((p) => (
                <div
                  key={p.id}
                  className="rounded border border-metal/35 bg-bg px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <PlanetGlyphSvg planet={p.id} className="w-4 h-4 text-metal" />
                    <span className="font-medium text-surface-text">
                      {PLANET_NAMES_VI[p.id]}
                    </span>
                    {p.isRetrograde ? (
                      <span className="px-1.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-[10px]">
                        Nghịch hành
                      </span>
                    ) : null}
                  </div>

                  <Link
                    href={`/phuong-tay/cung/${p.sign}`}
                    className="inline-flex items-center gap-1.5 text-surface-text hover:text-metal"
                  >
                    <SignGlyphSvg sign={p.sign} className="w-4 h-4 text-metal" />
                    <span>{ZODIAC_SIGN_NAMES_VI[p.sign]}</span>
                    <span className="font-ritual text-metal">
                      {p.degreeInSign.toFixed(1)}°
                    </span>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-text-muted text-right">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </FoldedMapCard>
    </div>
  );
}
