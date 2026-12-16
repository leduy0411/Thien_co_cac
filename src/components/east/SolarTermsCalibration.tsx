'use client';

import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

const SOLAR_TERMS_24 = [
  { name: 'Lập Xuân', lon: 315, season: 'Xuân' },
  { name: 'Vũ Thủy', lon: 330, season: 'Xuân' },
  { name: 'Kinh Trập', lon: 345, season: 'Xuân' },
  { name: 'Xuân Phân', lon: 0, season: 'Xuân' },
  { name: 'Thanh Minh', lon: 15, season: 'Xuân' },
  { name: 'Cốc Vũ', lon: 30, season: 'Xuân' },
  { name: 'Lập Hạ', lon: 45, season: 'Hạ' },
  { name: 'Tiểu Mãn', lon: 60, season: 'Hạ' },
  { name: 'Mang Chủng', lon: 75, season: 'Hạ' },
  { name: 'Hạ Chí', lon: 90, season: 'Hạ' },
  { name: 'Tiểu Thử', lon: 105, season: 'Hạ' },
  { name: 'Đại Thử', lon: 120, season: 'Hạ' },
  { name: 'Lập Thu', lon: 135, season: 'Thu' },
  { name: 'Xử Thử', lon: 150, season: 'Thu' },
  { name: 'Bạch Lộ', lon: 165, season: 'Thu' },
  { name: 'Thu Phân', lon: 180, season: 'Thu' },
  { name: 'Hàn Lộ', lon: 195, season: 'Thu' },
  { name: 'Sương Giáng', lon: 210, season: 'Thu' },
  { name: 'Lập Đông', lon: 225, season: 'Đông' },
  { name: 'Tiểu Tuyết', lon: 240, season: 'Đông' },
  { name: 'Đại Tuyết', lon: 255, season: 'Đông' },
  { name: 'Đông Chí', lon: 270, season: 'Đông' },
  { name: 'Tiểu Hàn', lon: 285, season: 'Đông' },
  { name: 'Đại Hàn', lon: 300, season: 'Đông' },
] as const;

interface CalibrationCardInfo {
  quadrant: 0 | 1 | 2 | 3;
  code: string;
  title: string;
  rangeLabel: string;
  detail: string;
}

const CALIBRATION_CARDS: readonly CalibrationCardInfo[] = [
  {
    quadrant: 0,
    code: 'LỚP 01 · THIÊN VĂN',
    title: 'Tiết Khí chuẩn kinh độ Mặt Trời',
    rangeLabel: 'Lập Xuân (315°) → Cốc Vũ (30°)',
    detail:
      'Giải phương trình thiên văn theo kinh độ hoàng đạo Mặt Trời thực (sai số dưới 1 phút) để phân định chính xác điểm Lập Xuân và 12 Tiết cho Bát Tự.',
  },
  {
    quadrant: 1,
    code: 'LỚP 02 · CANH GIỜ',
    title: 'Quy tắc Giờ Tý 23h/00h',
    rangeLabel: 'Lập Hạ (45°) → Đại Thử (120°)',
    detail:
      'Tách bạch Dạ Tý (23:00–23:59) và Chính Tý (00:00–00:59) với công tắc so sánh trực tiếp hai trường phái đổi Trụ Ngày lúc 23:00 hoặc 24:00.',
  },
  {
    quadrant: 2,
    code: 'LỚP 03 · LỊCH PHÁP',
    title: 'Xử lý Tháng Nhuận Hồ Ngọc Đức',
    rangeLabel: 'Lập Thu (135°) → Sương Giáng (210°)',
    detail:
      'Định ngày Sóc và Trung Khí theo giờ chuẩn Việt Nam (kinh tuyến 105° Đông): tháng Đông Chí luôn là tháng 11, tháng đầu không có Trung Khí đặt làm tháng nhuận.',
  },
  {
    quadrant: 3,
    code: 'LỚP 04 · LỊCH SỬ',
    title: 'Cảnh báo Múi Giờ Lịch Sử (1959–1975)',
    rangeLabel: 'Lập Đông (225°) → Đại Hàn (300°)',
    detail:
      'Tự động phát hiện các năm sinh 1959–1975 tại Việt Nam — giai đoạn hai miền từng áp dụng quy ước múi giờ lệch nhau 1 tiếng — để nhắc kiểm chứng giờ sinh thực tế.',
  },
];

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function quadrantArcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polarPoint(cx, cy, rOuter, startDeg);
  const p2 = polarPoint(cx, cy, rOuter, endDeg);
  const p3 = polarPoint(cx, cy, rInner, endDeg);
  const p4 = polarPoint(cx, cy, rInner, startDeg);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

/**
 * Vòng 24 Tiết Khí đồng bộ 4 Thẻ Hiệu Chỉnh Lịch Pháp (SVG + CSS transform/opacity thuần):
 * - Kim chỉ đỏ cam quét qua từng cung phần tư kèm cung sáng.
 * - Thẻ tương ứng với cung phần tư tự động sáng viền vàng cam và hiện dấu tích xác nhận.
 * - Tạm dừng khi tab ẩn (visibilitychange) và đứng tĩnh khi prefers-reduced-motion: reduce.
 */
export function SolarTermsCalibration({ compact = false }: { compact?: boolean }) {
  const [stepCount, setStepCount] = useState<number>(0);
  const [pinnedQuadrant, setPinnedQuadrant] = useState<0 | 1 | 2 | 3 | null>(null);

  useEffect(() => {
    if (pinnedQuadrant !== null) {
      return;
    }

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined') {
        if (document.visibilityState === 'hidden') {
          return;
        }
        if (
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          return;
        }
      }
      setStepCount((prev) => prev + 1);
    }, 850);

    return () => {
      window.clearInterval(timer);
    };
  }, [pinnedQuadrant]);

  const activeTermIdx =
    pinnedQuadrant !== null ? pinnedQuadrant * 6 + 2 : stepCount % 24;
  const activeQuadrant = (
    pinnedQuadrant !== null
      ? pinnedQuadrant
      : Math.floor((stepCount % 24) / 6)
  ) as 0 | 1 | 2 | 3;

  const needleDeg =
    pinnedQuadrant !== null ? (pinnedQuadrant * 6 + 2) * 15 : stepCount * 15;
  const activeTerm = SOLAR_TERMS_24[activeTermIdx];
  const quadStartDeg = activeQuadrant * 90;
  const quadEndDeg = quadStartDeg + 90;

  const renderCard = (card: CalibrationCardInfo) => {
    const isActive = activeQuadrant === card.quadrant;
    const isPinned = pinnedQuadrant === card.quadrant;

    return (
      <button
        key={card.quadrant}
        type="button"
        onClick={() =>
          setPinnedQuadrant((prev) =>
            prev === card.quadrant ? null : card.quadrant
          )
        }
        aria-pressed={isPinned}
        className={`touch-target w-full text-left rounded-lg border p-4 transition-colors duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
          isActive
            ? 'border-jade/60 bg-surface-raised/90'
            : 'border-jade/14 bg-bg/80 hover:border-jade/38 hover:bg-surface/85'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-ritual tracking-wider uppercase text-jade/90 font-semibold">
            {card.code}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-opacity ${
              isActive
                ? 'bg-jade-deep/75 text-moon border border-jade/55 opacity-100'
                : 'border border-jade/18 bg-bg-deep/70 text-text-muted opacity-75'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{isActive ? 'Đang đối chiếu' : 'Chuẩn hóa'}</span>
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-moon leading-snug">
            {card.title}
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">{card.detail}</p>
        </div>

        <p className="text-xs text-jade/80 border-t border-jade/12 pt-2">
          Cung quét: {card.rangeLabel}
        </p>
      </button>
    );
  };

  return (
    <section
      aria-label="Vòng 24 Tiết Khí và 4 Lớp Hiệu Chỉnh Lịch Pháp"
      className="tcc-panel p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-jade/16 pb-4">
        <div className="space-y-1">
          <p className="tcc-eyebrow">
            Chuẩn Mực Học Thuật · Thiên Văn Lịch Pháp
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-moon">
            Vòng 24 Tiết Khí &amp; 4 Lớp Hiệu Chỉnh Lịch Pháp
          </h2>
        </div>

        <div className="flex items-center gap-3 text-xs text-text-muted">
          <span>
            Kim đang quét:{' '}
            <strong className="text-moon font-semibold">
              {activeTerm.name} ({activeTerm.lon}°)
            </strong>
          </span>
          {pinnedQuadrant !== null ? (
            <button
              type="button"
              onClick={() => setPinnedQuadrant(null)}
              className="tcc-btn-secondary touch-target px-3 py-1 text-xs text-jade cursor-pointer"
            >
              Tiếp tục quét
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Cột trái: Thẻ 1 (Q0) & Thẻ 4 (Q3) */}
        <div className="lg:col-span-4 space-y-4 order-2 lg:order-1">
          {renderCard(CALIBRATION_CARDS[0])}
          {renderCard(CALIBRATION_CARDS[3])}
        </div>

        {/* Tâm điểm: Vòng SVG 24 Tiết Khí có kim chỉ đỏ cam & cung sáng */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2">
          <svg
            viewBox="0 0 400 400"
            fill="none"
            role="img"
            aria-label={`Vòng 24 Tiết Khí đang chỉ ${activeTerm.name}`}
            className={`w-full ${compact ? 'max-w-[290px]' : 'max-w-[340px]'} h-auto`}
          >
            {/* Vòng khung ngoài & trong */}
            <circle
              cx="200"
              cy="200"
              r="188"
              stroke="#2e7d73"
              strokeWidth="1.5"
              strokeOpacity="0.72"
            />
            <circle
              cx="200"
              cy="200"
              r="142"
              stroke="#2e7d73"
              strokeWidth="1.1"
              strokeOpacity="0.5"
            />
            <circle
              cx="200"
              cy="200"
              r="92"
              stroke="#2e7d73"
              strokeWidth="1.1"
              strokeOpacity="0.55"
            />

            {/* Đường chữ thập chia 4 cung phần tư */}
            <line x1="200" y1="12" x2="200" y2="388" stroke="#2e7d73" strokeOpacity="0.24" strokeDasharray="3 4" />
            <line x1="12" y1="200" x2="388" y2="200" stroke="#2e7d73" strokeOpacity="0.24" strokeDasharray="3 4" />

            {/* Cung sáng phần tư đang được kim chỉ quét qua (tông linh quang ngọc lam Dạ Tiên Giới) */}
            <path
              d={quadrantArcPath(200, 200, 186, 92, quadStartDeg, quadEndDeg)}
              fill="#6fd3c1"
              fillOpacity="0.13"
              stroke="#6fd3c1"
              strokeWidth="1.2"
              strokeOpacity="0.72"
            />

            {/* 24 vạch và nhãn Tiết Khí */}
            {SOLAR_TERMS_24.map((term, idx) => {
              const angle = idx * 15;
              const isTiet = idx % 2 === 0;
              const isCurrent = idx === activeTermIdx;
              const inActiveQuad = Math.floor(idx / 6) === activeQuadrant;
              const tickOuter = polarPoint(200, 200, 188, angle);
              const tickInner = polarPoint(200, 200, isTiet ? 174 : 179, angle);

              // Xoay chữ hướng tâm đọc thuận cả hai nửa trái/phải
              const flipText = angle > 180;
              const textRotate = flipText ? angle + 90 : angle - 90;
              const labelPoint = polarPoint(200, 200, 158, angle);

              return (
                <g key={term.name}>
                  <line
                    x1={tickInner.x}
                    y1={tickInner.y}
                    x2={tickOuter.x}
                    y2={tickOuter.y}
                    stroke={isCurrent ? '#6fd3c1' : '#2e7d73'}
                    strokeWidth={isCurrent ? 2.2 : isTiet ? 1.3 : 0.8}
                    strokeOpacity={isCurrent ? 1 : inActiveQuad ? 0.85 : 0.45}
                  />
                  <text
                    x={labelPoint.x}
                    y={labelPoint.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${textRotate} ${labelPoint.x} ${labelPoint.y})`}
                    fill={
                      isCurrent
                        ? '#fff8eb'
                        : inActiveQuad
                          ? '#e8eef2'
                          : '#9fb0bf'
                    }
                    fontSize={isCurrent ? '8.6' : '7.6'}
                    fontWeight={isCurrent || isTiet ? '700' : '400'}
                  >
                    {term.name}
                  </text>
                </g>
              );
            })}

            {/* Nhãn 4 mùa ở vành trong */}
            {[
              { label: 'XUÂN', deg: 45 },
              { label: 'HẠ', deg: 135 },
              { label: 'THU', deg: 225 },
              { label: 'ĐÔNG', deg: 315 },
            ].map((s, qIdx) => {
              const pt = polarPoint(200, 200, 116, s.deg);
              const active = activeQuadrant === qIdx;
              return (
                <text
                  key={s.label}
                  x={pt.x}
                  y={pt.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={active ? '#6fd3c1' : '#2e7d73'}
                  fillOpacity={active ? 1 : 0.55}
                  fontSize="11"
                  fontWeight="700"
                  className="font-heading"
                >
                  {s.label}
                </text>
              );
            })}

            {/* Kim chỉ tinh bàn (kim quang + mũi chu sa) quét vòng tròn */}
            <g
              className="solar-needle-rotate"
              style={{ transform: `rotate(${needleDeg}deg)` }}
            >
              {/* Đuôi kim đối trọng */}
              <line
                x1="200"
                y1="200"
                x2="200"
                y2="230"
                stroke="#6fd3c1"
                strokeOpacity="0.55"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Thân kim quang mảnh thanh thoát */}
              <line
                x1="200"
                y1="200"
                x2="200"
                y2="35"
                stroke="#e3c77a"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              {/* Đầu mũi tên chu sa mảnh */}
              <polygon
                points="200,22 195,38 205,38"
                fill="#c0392b"
                stroke="#e3c77a"
                strokeWidth="0.9"
              />
            </g>

            {/* Tâm la bàn Tiết Khí */}
            <circle
              cx="200"
              cy="200"
              r="38"
              fill="#0a0f1a"
              stroke="#6fd3c1"
              strokeWidth="1.5"
            />
            <text
              x="200"
              y="194"
              textAnchor="middle"
              fill="#e8eef2"
              fontSize="10.5"
              fontWeight="700"
              className="font-heading"
            >
              {activeTerm.name}
            </text>
            <text
              x="200"
              y="210"
              textAnchor="middle"
              fill="#6fd3c1"
              fontSize="9.5"
              fontWeight="700"
              className="font-ritual"
            >
              {activeTerm.lon}°
            </text>
          </svg>
        </div>

        {/* Cột phải: Thẻ 2 (Q1) & Thẻ 3 (Q2) */}
        <div className="lg:col-span-4 space-y-4 order-3">
          {renderCard(CALIBRATION_CARDS[1])}
          {renderCard(CALIBRATION_CARDS[2])}
        </div>
      </div>
    </section>
  );
}
