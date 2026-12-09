import React from 'react';

export interface BrandLogoProps {
  compact?: boolean;
  showSubtitle?: boolean;
}

/**
 * Nhận diện thương hiệu Thiên Cơ Các:
 * - Chữ thư pháp Hán tự 天機閣 (SVG bài vị dọc cổ phong kết hợp dấu chấm chu sa).
 * - Chữ "Thiên Cơ Các" bằng font serif Cormorant Garamond giãn chữ thanh thoát.
 */
export function BrandLogo({
  compact = false,
  showSubtitle = true,
}: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Huy hiệu thư pháp 天機閣 dạng bài vị dọc nhỏ gọn */}
      <svg
        viewBox="0 0 36 48"
        fill="none"
        aria-hidden="true"
        className={compact ? 'w-7 h-9 shrink-0' : 'w-8 h-11 shrink-0'}
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="45"
          rx="4"
          fill="#121b2a"
          stroke="#6fd3c1"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <rect
          x="4"
          y="4"
          width="28"
          height="40"
          rx="2.5"
          stroke="#2e7d73"
          strokeOpacity="0.6"
          strokeWidth="0.8"
        />
        <text
          x="18"
          y="15"
          textAnchor="middle"
          fill="#e8eef2"
          fontSize="11"
          fontWeight="700"
          className="font-han"
        >
          天
        </text>
        <text
          x="18"
          y="28"
          textAnchor="middle"
          fill="#6fd3c1"
          fontSize="11"
          fontWeight="700"
          className="font-han"
        >
          機
        </text>
        <text
          x="18"
          y="40.5"
          textAnchor="middle"
          fill="#e8eef2"
          fontSize="11"
          fontWeight="700"
          className="font-han"
        >
          閣
        </text>
        {/* Chấm ấn chu sa nhỏ ở góc dưới phải */}
        <circle cx="28.5" cy="39.5" r="2.2" fill="#c0392b" />
      </svg>

      <span className="inline-flex flex-col justify-center">
        <span
          className={`font-heading font-bold tracking-[0.1em] text-moon leading-none ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          }`}
        >
          Thiên Cơ Các
        </span>
        {showSubtitle ? (
          <span className="text-[11px] text-jade/90 tracking-[0.22em] uppercase mt-1 leading-none">
            Vân Hải Mệnh Lý
          </span>
        ) : null}
      </span>
    </span>
  );
}
