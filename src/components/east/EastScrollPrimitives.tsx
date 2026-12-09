import React from 'react';
import type { NguHanh } from '@/lib/engines/types';
import { SealStamp } from '@/components/east/SealStamp';
import { ScrollUnrollCard } from '@/components/motion/ScrollUnrollCard';

export { SealStamp, SealStamp as CinnabarSealStamp };

export const NGU_HANH_LABELS: Record<NguHanh, string> = {
  kim: 'Hành Kim',
  moc: 'Hành Mộc',
  thuy: 'Hành Thủy',
  hoa: 'Hành Hỏa',
  tho: 'Hành Thổ',
};

export type StarBrightnessCode = 'M' | 'V' | 'Đ' | 'B' | 'H';

export const STAR_BRIGHTNESS_INFO: Record<
  StarBrightnessCode,
  {
    short: StarBrightnessCode;
    full: string;
    isAuspicious: boolean;
  }
> = {
  M: { short: 'M', full: 'Miếu', isAuspicious: true },
  V: { short: 'V', full: 'Vượng', isAuspicious: true },
  Đ: { short: 'Đ', full: 'Đắc', isAuspicious: true },
  B: { short: 'B', full: 'Bình', isAuspicious: false },
  H: { short: 'H', full: 'Hãm', isAuspicious: false },
};

/**
 * Dấu triện độ sáng (Miếu, Vượng, Đắc, Bình, Hãm) đóng xuống theo nhịp
 * trên giao diện sách cổ kẻ cột dọc của 14 Chính Tinh.
 */
export function BrightnessSealStamp({
  code,
  delayMs = 0,
  compact = false,
}: {
  code: StarBrightnessCode;
  delayMs?: number;
  compact?: boolean;
}) {
  const info = STAR_BRIGHTNESS_INFO[code];
  const isCrimson = code === 'M' || code === 'V' || code === 'Đ';
  const isDark = code === 'H';

  const toneClasses = isCrimson
    ? 'border-accent-primary bg-accent-primary text-on-accent-primary'
    : isDark
      ? 'border-metal/45 bg-bg text-text-muted'
      : 'border-metal bg-accent-secondary text-on-accent-secondary';

  return (
    <span
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      title={`Độ sáng: ${info.full} địa (${info.short})`}
      className={`animate-seal-stamp inline-flex items-center justify-center rounded-xs border font-heading font-bold tracking-wider select-none ${toneClasses} ${
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-xs min-w-[46px]'
      }`}
    >
      {info.full}
    </span>
  );
}

/**
 * Đồ hình SVG 6 hào Kinh Dịch (vẽ hào 1 từ dưới lên hào 6 ở trên cùng).
 * Hỗ trợ hiệu ứng quét nét mực lần lượt từ Hào 1 -> Hào 6 (`animateInk`)
 * và đánh dấu hào động (6 = Lão Âm ×, 9 = Lão Dương ○) kèm nhịp sáng đỏ chu sa.
 */
export function HexagramLinesSvg({
  bits,
  movingPositions = [],
  animateInk = false,
  className = 'w-28 h-28',
}: {
  bits: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  movingPositions?: ReadonlyArray<number>;
  animateInk?: boolean;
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
        const strokeColor = isMoving ? '#f07167' : '#e8eef2';
        // Quét nét mực lần lượt từ Hào 1 (dưới cùng) lên Hào 6 (trên cùng)
        const inkDelayMs = bitIdx * 95;

        return (
          <g key={linePosition}>
            {/* Nhãn hào 1..6 bên trái */}
            <text
              x="6"
              y={y + 3.5}
              fill="#9fb0bf"
              fontSize="9.5"
              className="font-body font-medium"
            >
              {linePosition}
            </text>

            <g
              className={animateInk ? 'animate-hex-ink' : undefined}
              style={
                animateInk
                  ? {
                      transformOrigin: '22px 0px',
                      animationDelay: `${inkDelayMs}ms`,
                    }
                  : undefined
              }
            >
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
            </g>

            {/* Dấu hào động đỏ chu sa kèm nhịp sáng nhẹ */}
            {isMoving ? (
              <g className="animate-moving-pulse">
                {isYang ? (
                  <circle
                    cx="126"
                    cy={y}
                    r="4.2"
                    fill="#c0392b"
                    fillOpacity="0.25"
                    stroke="#f07167"
                    strokeWidth="1.6"
                  />
                ) : (
                  <>
                    <circle cx="126" cy={y} r="5.5" fill="#c0392b" fillOpacity="0.2" />
                    <path
                      d={`M122.5 ${y - 3.5}L129.5 ${y + 3.5}M129.5 ${y - 3.5}L122.5 ${y + 3.5}`}
                      stroke="#f07167"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Thẻ cuộn trục tiên hiệp với hai thanh trục gỗ tối ở trên và dưới,
 * tự mở dần theo chiều dọc (scaleY + opacity, 600ms) khi cuộn tới.
 */
export function AntiqueScrollCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <ScrollUnrollCard className={className}>{children}</ScrollUnrollCard>;
}
