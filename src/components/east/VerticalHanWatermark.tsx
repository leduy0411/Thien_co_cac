import React from 'react';

export interface VerticalHanWatermarkProps {
  /** Chữ Hán trang trí nền viết dọc (CHỈ dùng chữ Hán: 卜, 命, 八字, 生肖, 曆...) */
  han: string;
  /** Căn lề phải (mặc định) hoặc trái của vùng chứa */
  position?: 'right' | 'left';
  className?: string;
}

/**
 * Chữ Hán lớn, mờ, viết dọc (`writing-mode: vertical-rl`) làm LỚP NỀN trang trí tuyệt đối:
 * - Luôn `position: absolute`, `pointer-events-none`, `aria-hidden="true"`, không chiếm chỗ trong luồng bố cục.
 * - Đặt ở góc phải phía sau tiêu đề, `opacity: 0.06` (trong khoảng 0.05–0.08), tràn nhẹ ra mép khối qua `overflow-hidden`.
 * - TUYỆT ĐỐI không dùng `writing-mode: vertical-rl` cho chữ tiếng Việt / chữ Latin.
 */
export function VerticalHanWatermark({
  han,
  position = 'right',
  className = '',
}: VerticalHanWatermarkProps) {
  const posClasses =
    position === 'left'
      ? '-left-1 sm:left-1'
      : '-right-1 sm:right-2';

  return (
    <span
      aria-hidden="true"
      lang="zh-Hant"
      className={`writing-vertical font-han pointer-events-none select-none absolute -top-3 z-0 text-[5rem] sm:text-[6.75rem] lg:text-[8.25rem] font-bold leading-none tracking-[0.08em] text-jade opacity-[0.06] ${posClasses} ${className}`}
    >
      {han}
    </span>
  );
}
