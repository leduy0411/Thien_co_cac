import React from 'react';
import type { NguHanh } from '@/lib/engines/types';

export const NGU_HANH_LABELS: Record<NguHanh, string> = {
  kim: 'Hành Kim',
  moc: 'Hành Mộc',
  thuy: 'Hành Thủy',
  hoa: 'Hành Hỏa',
  tho: 'Hành Thổ',
};

/**
 * Ấn triện chu sa vuông đóng xuống góc thẻ kết quả Phương Đông.
 */
export function CinnabarSealStamp({
  label = 'THIÊN CƠ',
  subLabel = 'ẤN GIÁM',
}: {
  label?: string;
  subLabel?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="inline-flex flex-col items-center justify-center w-16 h-16 rounded-xs border-2 border-accent-primary bg-accent-primary/15 text-accent-text select-none rotate-[-4deg] shrink-0"
    >
      <span className="border border-accent-primary/70 w-[56px] h-[56px] flex flex-col items-center justify-center leading-tight">
        <span className="font-heading text-[11px] font-bold tracking-widest">
          {label}
        </span>
        <span className="font-heading text-[10px] font-semibold tracking-wider">
          {subLabel}
        </span>
      </span>
    </div>
  );
}

/**
 * Đồ hình SVG 6 hào Kinh Dịch (vẽ hào 1 từ dưới lên hào 6 ở trên cùng).
 * Hỗ trợ đánh dấu hào động (6 = Lão Âm ×, 9 = Lão Dương ○).
 */
export function HexagramLinesSvg({
  bits,
  movingPositions = [],
  className = 'w-28 h-28',
}: {
  bits: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  movingPositions?: ReadonlyArray<number>;
  className?: string;
}) {
  const movingSet = new Set(movingPositions);

  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      role="img"
      aria-label="Đồ hình sáu hào Kinh Dịch"
      className={className}
    >
      {[5, 4, 3, 2, 1, 0].map((bitIdx, rowIdx) => {
        const linePosition = bitIdx + 1;
        const isYang = bits[bitIdx] === 1;
        const isMoving = movingSet.has(linePosition);
        const y = 14 + rowIdx * 18;
        const strokeColor = isMoving ? '#f28b82' : '#e8dcc0';

        return (
          <g key={linePosition}>
            {/* Nhãn hào 1..6 bên trái */}
            <text
              x="6"
              y={y + 3.5}
              fill="#bfb093"
              fontSize="9.5"
              className="font-ritual"
            >
              {linePosition}
            </text>

            {isYang ? (
              <rect
                x="22"
                y={y - 3.5}
                width="92"
                height="7"
                rx="1.2"
                fill={strokeColor}
              />
            ) : (
              <>
                <rect
                  x="22"
                  y={y - 3.5}
                  width="39"
                  height="7"
                  rx="1.2"
                  fill={strokeColor}
                />
                <rect
                  x="75"
                  y={y - 3.5}
                  width="39"
                  height="7"
                  rx="1.2"
                  fill={strokeColor}
                />
              </>
            )}

            {/* Dấu hào động bên phải */}
            {isMoving ? (
              isYang ? (
                <circle
                  cx="126"
                  cy={y}
                  r="4"
                  stroke="#f28b82"
                  strokeWidth="1.6"
                />
              ) : (
                <path
                  d={`M122 ${y - 4}L130 ${y + 4}M130 ${y - 4}L122 ${y + 4}`}
                  stroke="#f28b82"
                  strokeWidth="1.6"
                />
              )
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Thẻ cuộn trục cổ phong có hai thanh trục đồng ở đầu và chân cuộn.
 */
export function AntiqueScrollCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`animate-reveal-once ${className}`}>
      {/* Thanh trục cuộn trên */}
      <div
        aria-hidden="true"
        className="h-2.5 mx-1 rounded-t-sm bg-accent-secondary border border-metal/70 flex items-center justify-between px-2"
      >
        <span className="w-2 h-1 rounded-full bg-metal" />
        <span className="w-2 h-1 rounded-full bg-metal" />
      </div>

      {/* Thân cuộn trục */}
      <div className="border-x border-metal/50 bg-bg-elevated p-5 sm:p-7">
        {children}
      </div>

      {/* Thanh trục cuộn dưới */}
      <div
        aria-hidden="true"
        className="h-2.5 mx-1 rounded-b-sm bg-accent-secondary border border-metal/70 flex items-center justify-between px-2"
      >
        <span className="w-2 h-1 rounded-full bg-metal" />
        <span className="w-2 h-1 rounded-full bg-metal" />
      </div>
    </div>
  );
}
