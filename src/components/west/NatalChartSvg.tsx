'use client';

import React from 'react';
import type { AstroChart, PlanetId, ZodiacSignId } from '@/lib/engines/types';
import {
  PLANET_NAMES_VI,
  ZODIAC_SIGN_IDS,
  ZODIAC_SIGN_NAMES_VI,
} from '@/lib/engines/astrology-engine';
import { PlanetGlyphSvg, SignGlyphSvg } from '@/components/west/AstroGlyphs';

const CX = 240;
const CY = 240;

const ROMAN_HOUSES = [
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
 * Đưa kinh độ hoàng đạo sang góc màn hình (Ascendant cố định ở hướng Tây / 9 giờ = 180°,
 * các cung đi ngược chiều kim đồng hồ quanh vòng tròn).
 */
function eclipticToScreenDeg(lon: number, ascOffsetLon: number): number {
  return 180 - (lon - ascOffsetLon);
}

function pointAt(r: number, screenDeg: number) {
  const rad = (screenDeg * Math.PI) / 180;
  return {
    x: Number((CX + r * Math.cos(rad)).toFixed(2)),
    y: Number((CY + r * Math.sin(rad)).toFixed(2)),
  };
}

/**
 * Natal Chart SVG cổ điển có nét vẽ vòng tròn dần bằng stroke-dashoffset.
 */
export function NatalChartSvg({
  chart,
  showHouses,
  planetsToDisplay,
  className = 'w-full max-w-[460px] mx-auto',
}: {
  chart: AstroChart;
  showHouses: boolean;
  planetsToDisplay?: readonly PlanetId[];
  className?: string;
}) {
  const ascLon = showHouses && chart.ascendant ? chart.ascendant.longitude : 0;

  const visiblePlanets = planetsToDisplay
    ? chart.planets.filter((p) => planetsToDisplay.includes(p.id))
    : chart.planets;

  // Tách nhẹ góc các hành tinh sát nhau để không đè glyph
  const sortedPlanets = [...visiblePlanets].sort(
    (a, b) => a.longitude - b.longitude
  );
  const adjustedLons = new Map<PlanetId, number>();
  for (let i = 0; i < sortedPlanets.length; i += 1) {
    const curr = sortedPlanets[i];
    let displayLon = curr.longitude;
    if (i > 0) {
      const prevLon = adjustedLons.get(sortedPlanets[i - 1].id)!;
      if (Math.abs(displayLon - prevLon) < 12) {
        displayLon = prevLon + 12;
      }
    }
    adjustedLons.set(curr.id, displayLon);
  }

  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      role="img"
      aria-label="Biểu đồ tròn Bản Đồ Sao Phương Tây"
      className={className}
    >
      {/* Các vòng tròn hoàng đạo vẽ nét bằng stroke-dashoffset */}
      <circle
        cx={CX}
        cy={CY}
        r="214"
        stroke="#b8923a"
        strokeWidth="1.6"
        className="natal-draw-circle"
      />
      <circle
        cx={CX}
        cy={CY}
        r="174"
        stroke="#b8923a"
        strokeWidth="1.2"
        strokeOpacity="0.8"
        className="natal-draw-circle"
      />
      <circle
        cx={CX}
        cy={CY}
        r="118"
        stroke="#b8923a"
        strokeWidth="1"
        strokeOpacity="0.6"
      />

      {/* 12 phân khu cung hoàng đạo */}
      {ZODIAC_SIGN_IDS.map((signId: ZodiacSignId, idx) => {
        const startLon = idx * 30;
        const midLon = startLon + 15;
        const pOuter = pointAt(214, eclipticToScreenDeg(startLon, ascLon));
        const pInner = pointAt(174, eclipticToScreenDeg(startLon, ascLon));
        const pGlyph = pointAt(194, eclipticToScreenDeg(midLon, ascLon));

        return (
          <g key={signId}>
            <line
              x1={pInner.x}
              y1={pInner.y}
              x2={pOuter.x}
              y2={pOuter.y}
              stroke="#b8923a"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <g
              transform={`translate(${pGlyph.x - 10}, ${pGlyph.y - 10})`}
              className="text-metal"
            >
              <title>{ZODIAC_SIGN_NAMES_VI[signId]}</title>
              <SignGlyphSvg sign={signId} className="w-5 h-5" />
            </g>
          </g>
        );
      })}

      {/* 12 đường ranh Nhà & số La Mã khi có đủ giờ và nơi sinh */}
      {showHouses && chart.houses
        ? chart.houses.map((house, idx) => {
            const nextHouse = chart.houses![(idx + 1) % 12];
            const cuspDeg = eclipticToScreenDeg(house.longitude, ascLon);
            const isAxis = house.house === 1 || house.house === 10 || house.house === 4 || house.house === 7;
            const pOuter = pointAt(174, cuspDeg);
            const pInner = pointAt(118, cuspDeg);

            let span = (nextHouse.longitude - house.longitude + 360) % 360;
            if (span === 0) span = 30;
            const midHouseLon = house.longitude + span / 2;
            const pLabel = pointAt(130, eclipticToScreenDeg(midHouseLon, ascLon));

            return (
              <g key={house.house}>
                <line
                  x1={pInner.x}
                  y1={pInner.y}
                  x2={pOuter.x}
                  y2={pOuter.y}
                  stroke={isAxis ? '#7fd4c5' : '#b8923a'}
                  strokeWidth={isAxis ? '1.6' : '0.9'}
                  strokeOpacity={isAxis ? '0.9' : '0.45'}
                />
                <text
                  x={pLabel.x}
                  y={pLabel.y + 3}
                  textAnchor="middle"
                  fill="#b5ab90"
                  fontSize="9.5"
                  className="font-ritual"
                >
                  {ROMAN_HOUSES[idx]}
                </text>
              </g>
            );
          })
        : null}

      {/* Đường góc chiếu trong vòng tâm */}
      {showHouses
        ? chart.aspects.slice(0, 16).map((asp, idx) => {
            const pA = chart.planets.find((p) => p.id === asp.planetA);
            const pB = chart.planets.find((p) => p.id === asp.planetB);
            if (!pA || !pB) return null;
            const ptA = pointAt(114, eclipticToScreenDeg(pA.longitude, ascLon));
            const ptB = pointAt(114, eclipticToScreenDeg(pB.longitude, ascLon));
            const isTense = asp.type === 'square' || asp.type === 'opposition';
            return (
              <line
                key={`${asp.planetA}-${asp.planetB}-${idx}`}
                x1={ptA.x}
                y1={ptA.y}
                x2={ptB.x}
                y2={ptB.y}
                stroke={isTense ? '#8e2a2a' : '#3f7f74'}
                strokeOpacity="0.6"
                strokeWidth="1"
              />
            );
          })
        : null}

      {/* Điểm & Glyph các hành tinh */}
      {sortedPlanets.map((planet) => {
        const trueScreenDeg = eclipticToScreenDeg(planet.longitude, ascLon);
        const displayScreenDeg = eclipticToScreenDeg(
          adjustedLons.get(planet.id) ?? planet.longitude,
          ascLon
        );
        const pTick = pointAt(174, trueScreenDeg);
        const pTickIn = pointAt(167, trueScreenDeg);
        const pIcon = pointAt(152, displayScreenDeg);

        return (
          <g key={planet.id}>
            <line
              x1={pTickIn.x}
              y1={pTickIn.y}
              x2={pTick.x}
              y2={pTick.y}
              stroke="#d9cfb4"
              strokeWidth="1.5"
            />
            <g
              transform={`translate(${pIcon.x - 9}, ${pIcon.y - 9})`}
              className={planet.isRetrograde ? 'text-accent-text' : 'text-surface-text'}
            >
              <title>
                {PLANET_NAMES_VI[planet.id]} — {ZODIAC_SIGN_NAMES_VI[planet.sign]}{' '}
                {planet.degreeInSign.toFixed(1)}°
              </title>
              <PlanetGlyphSvg planet={planet.id} className="w-[18px] h-[18px]" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
