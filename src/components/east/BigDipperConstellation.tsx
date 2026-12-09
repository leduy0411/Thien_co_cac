import React from 'react';
import { PauseWhenOffscreen } from '@/components/motion/PauseWhenOffscreen';

const BIG_DIPPER_STARS = [
  { id: 'thien-khu', name: 'Thiên Khu', sub: 'Tham Lang', x: 56, y: 34, delay: '0s' },
  { id: 'thien-toan', name: 'Thiên Toàn', sub: 'Cự Môn', x: 86, y: 68, delay: '0.6s' },
  { id: 'thien-co', name: 'Thiên Cơ', sub: 'Lộc Tồn', x: 146, y: 74, delay: '1.2s' },
  { id: 'thien-quyen', name: 'Thiên Quyền', sub: 'Văn Khúc', x: 178, y: 44, delay: '1.8s' },
  { id: 'ngoc-hanh', name: 'Ngọc Hành', sub: 'Liêm Trinh', x: 238, y: 48, delay: '2.4s' },
  { id: 'khai-duong', name: 'Khai Dương', sub: 'Vũ Khúc', x: 298, y: 36, delay: '3.0s' },
  { id: 'dao-quang', name: 'Dao Quang', sub: 'Phá Quân', x: 362, y: 56, delay: '3.6s' },
] as const;

export interface BigDipperConstellationProps {
  className?: string;
  showLabels?: boolean;
  caption?: string;
}

/**
 * Chòm Bắc Đẩu Thất Tinh: 7 ngôi sao sáng lên lần lượt theo nhịp
 * kèm đường nối mảnh tự vẽ bằng stroke-dashoffset (SVG + CSS thuần).
 */
export function BigDipperConstellation({
  className = '',
  showLabels = true,
  caption = 'BẮC ĐẨU THẤT TINH · ĐỊNH CỰC THIÊN BÀN',
}: BigDipperConstellationProps) {
  return (
    <PauseWhenOffscreen
      className={`w-full flex flex-col items-center justify-center select-none ${className}`}
    >
      <svg
        viewBox="0 0 420 108"
        fill="none"
        role="img"
        aria-label="Chòm sao Bắc Đẩu Thất Tinh nối nét cổ phong"
        className="w-full max-w-md h-auto overflow-visible"
      >
        {/* Đường viền miệng gàu Đẩu Khôi khép nhẹ (Thiên Quyền -> Thiên Khu) */}
        <line
          x1="178"
          y1="44"
          x2="56"
          y2="34"
          stroke="var(--metal)"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeDasharray="3 4"
        />

        {/* Đường nối chính 7 sao tự vẽ bằng stroke-dashoffset */}
        <path
          d="M 56 34 L 86 68 L 146 74 L 178 44 L 238 48 L 298 36 L 362 56"
          stroke="var(--metal)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-stroke-draw"
        />

        {/* 7 ngôi sao sáng lên lần lượt */}
        {BIG_DIPPER_STARS.map((star, idx) => (
          <g key={star.id}>
            <g
              className="animate-dipper-star"
              style={{ animationDelay: star.delay }}
            >
              {/* Vòng hào quang đồng mảnh */}
              <circle
                cx={star.x}
                cy={star.y}
                r="7.5"
                stroke="var(--metal)"
                strokeOpacity="0.38"
                strokeWidth="0.85"
              />
              {/* Chữ thập tia sao */}
              <path
                d={`M ${star.x - 5} ${star.y} H ${star.x + 5} M ${star.x} ${star.y - 5} V ${star.y + 5}`}
                stroke="var(--surface-text)"
                strokeOpacity="0.7"
                strokeWidth="0.8"
              />
              {/* Nhân sao sáng */}
              <circle
                cx={star.x}
                cy={star.y}
                r="2.8"
                fill={idx === 0 || idx === 6 ? 'var(--accent-text)' : 'var(--surface-text)'}
                stroke="var(--metal)"
                strokeWidth="0.9"
              />
            </g>

            {showLabels ? (
              <text
                x={star.x}
                y={star.y > 55 ? star.y + 18 : star.y - 13}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="8.5"
                fontWeight="500"
              >
                {star.name}
              </text>
            ) : null}
          </g>
        ))}
      </svg>

      {caption ? (
        <p className="mt-1 text-[10px] tracking-[0.22em] uppercase text-metal/85 text-center">
          {caption}
        </p>
      ) : null}
    </PauseWhenOffscreen>
  );
}
