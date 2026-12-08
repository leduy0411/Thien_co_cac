'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  PLANET_NAMES_VI,
  ZODIAC_SIGN_NAMES_VI,
  computeAstroChart,
  computeSynastryBetweenCharts,
} from '@/lib/engines/astrology-engine';
import type { PlaceEntry } from '@/lib/west-data';
import {
  FoldedMapCard,
  WaxSealStamp,
} from '@/components/west/WestChartPrimitives';

const ASPECT_LABELS = {
  conjunction: 'Trùng Tụ (0°)',
  sextile: 'Lục Hợp (60°)',
  square: 'Vuông Góc (90°)',
  trine: 'Tam Hợp (120°)',
  opposition: 'Đối Xung (180°)',
} as const;

export function HopDoiClient({ places }: { places: readonly PlaceEntry[] }) {
  const [dateA, setDateA] = useState('1997-04-12');
  const [timeA, setTimeA] = useState('09:00');
  const [placeIdA, setPlaceIdA] = useState(places[0]?.id ?? 'vn-ha-noi');

  const [dateB, setDateB] = useState('1998-11-28');
  const [timeB, setTimeB] = useState('15:30');
  const [placeIdB, setPlaceIdB] = useState(places[1]?.id ?? 'vn-tp-hcm');

  const result = useMemo(() => {
    const parseSide = (dStr: string, tStr: string, pId: string) => {
      const [y, m, d] = dStr.split('-').map((n) => Number.parseInt(n, 10));
      const [hh, mm] = tStr.split(':').map((n) => Number.parseInt(n, 10));
      const place = places.find((p) => p.id === pId) ?? places[0];
      return computeAstroChart({
        date: { year: y || 1998, month: m || 1, day: d || 1 },
        time: { hour: hh || 12, minute: mm || 0 },
        place,
      });
    };

    try {
      const chartA = parseSide(dateA, timeA, placeIdA);
      const chartB = parseSide(dateB, timeB, placeIdB);
      const synastry = computeSynastryBetweenCharts(chartA, chartB);
      return { ok: true as const, chartA, chartB, synastry };
    } catch (err) {
      return {
        ok: false as const,
        message:
          err instanceof Error
            ? err.message
            : 'Ngày sinh phải nằm trong khoảng 1900–2100.',
      };
    }
  }, [dateA, dateB, placeIdA, placeIdB, places, timeA, timeB]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded border border-metal/45 bg-bg-elevated p-5 space-y-3">
          <h2 className="font-heading text-xl font-bold text-metal">
            Người Thứ Nhất
          </h2>
          <label className="block space-y-1">
            <span className="text-xs text-text-muted">Ngày sinh Dương lịch</span>
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={dateA}
              onChange={(e) => setDateA(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-xs text-text-muted">Giờ sinh</span>
              <input
                type="time"
                value={timeA}
                onChange={(e) => setTimeA(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-text-muted">Nơi sinh</span>
              <select
                value={placeIdA}
                onChange={(e) => setPlaceIdA(e.target.value)}
                className="touch-target w-full px-2.5 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
              >
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="rounded border border-metal/45 bg-bg-elevated p-5 space-y-3">
          <h2 className="font-heading text-xl font-bold text-metal">
            Người Thứ Hai
          </h2>
          <label className="block space-y-1">
            <span className="text-xs text-text-muted">Ngày sinh Dương lịch</span>
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={dateB}
              onChange={(e) => setDateB(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-xs text-text-muted">Giờ sinh</span>
              <input
                type="time"
                value={timeB}
                onChange={(e) => setTimeB(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-text-muted">Nơi sinh</span>
              <select
                value={placeIdB}
                onChange={(e) => setPlaceIdB(e.target.value)}
                className="touch-target w-full px-2.5 py-2 rounded border border-metal/45 bg-bg text-sm text-surface-text"
              >
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {!result.ok ? (
        <div role="alert" className="rounded border border-accent-secondary p-4 text-sm text-accent-text">
          {result.message}
        </div>
      ) : (
        <FoldedMapCard>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/35 pb-4">
              <div className="space-y-1">
                <p className="font-ritual text-xs uppercase tracking-widest text-metal">
                  SYNASTRY · TƯƠNG HỢP HAI BẢN ĐỒ SAO
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                  Chỉ Số Giao Thoa: {result.synastry.score}/100
                </h2>
                <p className="text-sm text-text-muted">{result.synastry.summary}</p>
              </div>
              <WaxSealStamp topText="SYNASTRY" bottomText={`${result.synastry.score}/100`} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded border border-metal/35 bg-bg p-4 space-y-1">
                <p className="text-xs text-metal font-medium">Big 3 Người Thứ Nhất</p>
                <p className="font-heading text-lg font-bold text-surface-text">
                  Mặt Trời {ZODIAC_SIGN_NAMES_VI[result.chartA.planets[0].sign]} · Mặt Trăng{' '}
                  {ZODIAC_SIGN_NAMES_VI[result.chartA.planets[1].sign]}
                </p>
                {result.chartA.ascendant ? (
                  <p className="text-xs text-text-muted">
                    Cung Mọc: {ZODIAC_SIGN_NAMES_VI[result.chartA.ascendant.sign]}
                  </p>
                ) : null}
              </div>

              <div className="rounded border border-metal/35 bg-bg p-4 space-y-1">
                <p className="text-xs text-metal font-medium">Big 3 Người Thứ Hai</p>
                <p className="font-heading text-lg font-bold text-surface-text">
                  Mặt Trời {ZODIAC_SIGN_NAMES_VI[result.chartB.planets[0].sign]} · Mặt Trăng{' '}
                  {ZODIAC_SIGN_NAMES_VI[result.chartB.planets[1].sign]}
                </p>
                {result.chartB.ascendant ? (
                  <p className="text-xs text-text-muted">
                    Cung Mọc: {ZODIAC_SIGN_NAMES_VI[result.chartB.ascendant.sign]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-heading text-xl font-bold text-surface-text">
                Các Góc Chiếu Giao Thoa Nổi Bật
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                {result.synastry.crossAspects.map((asp, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-metal/30 bg-bg px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-surface-text">
                      {PLANET_NAMES_VI[asp.planetA]} (A) — {PLANET_NAMES_VI[asp.planetB]} (B)
                    </span>
                    <span className="text-metal font-medium">
                      {ASPECT_LABELS[asp.type]} (±{asp.orb}°)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-metal/25 text-xs">
              <Link
                href={`/phuong-tay/hop-cung/${result.chartA.planets[0].sign}-${result.chartB.planets[0].sign}`}
                className="text-accent-text hover:underline"
              >
                Xem bài hợp cung Mặt Trời {ZODIAC_SIGN_NAMES_VI[result.chartA.planets[0].sign]} &amp;{' '}
                {ZODIAC_SIGN_NAMES_VI[result.chartB.planets[0].sign]} →
              </Link>
              <p className="text-text-muted">Nội dung mang tính giải trí, tham khảo.</p>
            </div>
          </div>
        </FoldedMapCard>
      )}
    </div>
  );
}
