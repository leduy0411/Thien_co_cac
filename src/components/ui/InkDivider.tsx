import React from 'react';

export interface InkDividerProps {
  className?: string;
  /** Độ mờ chuẩn 0.4 theo quy chuẩn đường nét mực giữa các khu vực */
  opacity?: 'subtle' | 'default';
}

/**
 * Đường phân cách bằng nét bút mực ngang (dùng net-muc.webp làm mask, tô --jade).
 */
export function InkDivider({
  className = '',
  opacity = 'default',
}: InkDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center justify-center w-full py-2 ${className}`}
    >
      <span
        className={`ink-stroke-bold block w-full max-w-2xl h-3.5 bg-jade ${
          opacity === 'subtle' ? 'opacity-25' : 'opacity-40'
        }`}
      />
    </div>
  );
}
