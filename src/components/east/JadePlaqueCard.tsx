'use client';

import React from 'react';
import Image from 'next/image';

export interface JadePlaqueCardProps {
  eyebrow?: string;
  title: string;
  hanText?: string;
  /** Dòng 2 ngắn trong ngọc bài, ví dụ "Quẻ số 42 · Hào động: 1, 3" */
  subtitle?: string;
  /** Giữ tương thích ngược cho các trang khác (Tử Vi / Bát Tự) */
  summary?: string;
  meta?: string;
  cornerBadge?: React.ReactNode;
  className?: string;
}

/**
 * Thẻ Ngọc Bài Ngang dùng ảnh ngoc-bai-ngang.webp (1200x800, tỉ lệ 3:2):
 * - Chỉ hiển thị tối đa 2 dòng ngắn gọn trọn trong vùng phẳng giữa (tên quẻ + Hán văn; dòng 2 nhãn nhỏ).
 * - Tên quẻ tự thu gọn mượt bằng clamp để không xuống dòng hay chạm viền chạm khắc.
 * - Ấn triện gắn ở góc trên phải NGOÀI của ngọc bài (một phần nằm ngoài, nghiêng -4°), tuyệt đối không che chữ.
 */
export function JadePlaqueCard({
  eyebrow,
  title,
  hanText,
  subtitle,
  summary,
  meta,
  cornerBadge,
  className = '',
}: JadePlaqueCardProps) {
  const secondLine = subtitle ?? eyebrow;
  const showInlineDetails = !subtitle && Boolean(summary || meta);

  return (
    <div className={`w-full ${className}`}>
      {/* Mobile (< sm): khung ngọc bài gọn giữ nguyên ấn triện ở góc trên phải ngoài */}
      <div className="sm:hidden relative mx-auto max-w-[340px] rounded-xl border border-jade/40 bg-surface px-5 pt-10 pb-5 text-center space-y-1.5 shadow-[0_0_20px_-6px_rgba(111,211,193,0.28)]">
        {cornerBadge ? (
          <div className="pointer-events-none absolute -top-6 -right-1 z-20 -rotate-4 scale-[0.65] origin-center">
            {cornerBadge}
          </div>
        ) : null}

        <h3 className="font-heading text-[clamp(20px,5.6vw,25px)] font-bold text-spirit-gold leading-tight whitespace-nowrap">
          {title}{' '}
          {hanText ? (
            <span lang="zh-Hant" className="font-han text-jade font-normal">
              ({hanText})
            </span>
          ) : null}
        </h3>

        {secondLine ? (
          <p className="font-body text-xs sm:text-sm font-medium text-moon/90 tracking-wide">
            {secondLine}
          </p>
        ) : null}

        {showInlineDetails && summary ? (
          <p className="font-body text-sm text-moon/90 leading-relaxed pt-0.5">
            {summary}
          </p>
        ) : null}
        {showInlineDetails && meta ? (
          <p className="font-body text-xs text-text-muted">{meta}</p>
        ) : null}
      </div>

      {/* Tablet & Desktop (sm+): Ngọc bài ngang giữ đúng tỉ lệ 3:2 của ngoc-bai-ngang.webp */}
      <div className="hidden sm:block relative w-full max-w-[490px] mx-auto aspect-[3/2] jade-plaque-glow animate-reveal-once">
        {cornerBadge ? (
          <div className="pointer-events-none absolute -top-2.5 -right-7 z-20 -rotate-4 scale-[0.74] origin-center">
            {cornerBadge}
          </div>
        ) : null}

        <Image
          src="/images/ngoc-bai-ngang.webp"
          alt=""
          aria-hidden="true"
          fill
          loading="eager"
          sizes="(max-width: 768px) 440px, 490px"
          className="object-contain pointer-events-none select-none"
        />

        {/* Vùng phẳng ở giữa: chỉ chứa 2 dòng ngắn gọn, không chạm viền mây trên dưới */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-[13%] py-[24%] gap-2">
          <h3 className="font-heading text-[clamp(18px,2.3vw,26px)] font-bold text-spirit-gold leading-tight whitespace-nowrap [text-shadow:0_2px_10px_rgba(5,8,15,0.92)]">
            {title}{' '}
            {hanText ? (
              <span lang="zh-Hant" className="font-han text-jade font-normal">
                ({hanText})
              </span>
            ) : null}
          </h3>

          {secondLine ? (
            <p className="font-body text-xs sm:text-sm font-medium text-moon/95 tracking-wide [text-shadow:0_1px_6px_rgba(5,8,15,0.9)]">
              {secondLine}
            </p>
          ) : null}

          {showInlineDetails && summary ? (
            <p className="font-body text-xs text-moon/90 leading-snug line-clamp-2 max-w-[90%]">
              {summary}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
