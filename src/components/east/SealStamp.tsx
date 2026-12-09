import React from 'react';

export interface SealStampProps {
  label?: string;
  subLabel?: string;
  className?: string;
}

/**
 * Ấn triện đỏ chu sa vuông đóng xuống cạnh tiêu đề Hero & góc thẻ kết quả:
 * - Tự co giãn gọn gàng (`min-w-[84px] min-h-[84px] px-2.5 py-2`), không `truncate` hay `text-ellipsis`.
 * - Viền đỏ chu sa hơi nham nhở như dấu mộc thật bằng SVG filter tĩnh (`#tcc-seal-rough`).
 */
export function SealStamp({
  label = 'THIÊN CƠ',
  subLabel = 'ẤN GIÁM',
  className = '',
}: SealStampProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-seal-stamp relative inline-flex items-center justify-center min-w-[84px] min-h-[84px] p-1 bg-[#160b0d]/92 text-cinnabar-text shadow-[0_6px_18px_rgba(5,8,15,0.65)] select-none shrink-0 ${className}`}
    >
      {/* Viền ngoài đỏ chu sa nham nhở kiểu dấu mộc thật */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      >
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="97"
          fill="none"
          stroke="var(--cinnabar)"
          strokeWidth="2.6"
          vectorEffect="non-scaling-stroke"
          filter="url(#tcc-seal-rough)"
        />
      </svg>

      {/* Khung chữ bên trong tự co giãn, không cắt chữ, tương phản >= 4.5:1 */}
      <span className="relative w-full min-h-[76px] px-3 py-2 flex flex-col items-center justify-center gap-1 text-center rotate-[-2deg]">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        >
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            fill="none"
            stroke="var(--cinnabar)"
            strokeOpacity="0.9"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
            filter="url(#tcc-seal-rough)"
          />
        </svg>

        <span className="font-body text-[13px] font-bold leading-tight tracking-wider uppercase text-cinnabar-text">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="w-9 h-px bg-cinnabar/80 shrink-0"
        />
        <span className="font-body text-[11.5px] font-bold leading-tight tracking-wider uppercase text-cinnabar-text">
          {subLabel}
        </span>
      </span>
    </div>
  );
}
