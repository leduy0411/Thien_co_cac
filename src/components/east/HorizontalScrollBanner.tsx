'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface HorizontalScrollBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

/**
 * Cuộn trục NGANG dùng ảnh cuon-truc.webp tách 3 phần:
 * [Trục gỗ trái] | [Thân giấy co giãn ngang] | [Trục gỗ phải]
 * - Chỉ dùng cho khối ngắn và rộng (banner khu vực, tiêu đề quẻ/công cụ).
 * - Chiều cao cố định theo tỉ lệ ảnh gốc, KHÔNG kéo dọc làm méo trục gỗ.
 * - Khi cuộn tới: mở từ giữa ra hai bên (scaleX + opacity, 600ms); tắt hiệu ứng khi prefers-reduced-motion.
 */
export function HorizontalScrollBanner({
  eyebrow,
  title,
  subtitle,
  as = 'h2',
  className = '',
}: HorizontalScrollBannerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setOpened(true));
      return () => window.cancelAnimationFrame(raf);
    }

    if (el.getBoundingClientRect().top <= window.innerHeight + 60) {
      const raf = window.requestAnimationFrame(() => setOpened(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          setOpened(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      if (el.getBoundingClientRect().top <= window.innerHeight + 80) {
        setOpened(true);
        observer.disconnect();
        window.removeEventListener('scroll', onScrollFallback);
      }
    };
    window.addEventListener('scroll', onScrollFallback, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, []);

  const HeadingTag = as;

  return (
    <div ref={ref} className={`w-full ${className}`}>
      <div
        style={{
          transformOrigin: 'center center',
          transform: opened ? 'scaleX(1)' : 'scaleX(0.22)',
          opacity: opened ? 1 : 0,
          transitionProperty: 'transform, opacity',
          transitionDuration: '600ms',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="horizontal-scroll-unroll w-full h-[112px] sm:h-[138px] flex items-stretch select-none drop-shadow-[0_10px_24px_rgba(5,8,15,0.65)] will-change-transform"
      >
        {/* Trục gỗ trái giữ đúng tỉ lệ ảnh gốc (không kéo méo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none shrink-0 w-[30px] sm:w-[38px] h-full"
          style={{
            backgroundImage: 'url("/images/cuon-truc.webp")',
            backgroundPosition: 'left center',
            backgroundSize: 'auto 100%',
            backgroundRepeat: 'no-repeat',
          }}
        />

        {/* Thân cuộn trục ở giữa co giãn ngang mềm mượt */}
        <div
          className="relative flex-1 min-w-0 h-full flex flex-col items-center justify-center text-center px-2.5 sm:px-6 overflow-hidden"
          style={{
            backgroundImage: 'url("/images/cuon-truc.webp")',
            backgroundPosition: 'center center',
            backgroundSize: '124% 100%',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {eyebrow ? (
            <p className="font-body text-[9.5px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.22em] text-[#18564f] font-bold leading-tight">
              {eyebrow}
            </p>
          ) : null}
          <HeadingTag className="font-heading text-[18px] sm:text-3xl font-bold tracking-[0.03em] text-[#1c1b22] leading-[1.15] mt-0.5">
            {title}
          </HeadingTag>
          {subtitle ? (
            <p className="hidden sm:block font-body text-xs text-[#3b352d] font-medium max-w-2xl mt-1 leading-snug">
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Trục gỗ phải giữ đúng tỉ lệ ảnh gốc (không kéo méo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none shrink-0 w-[30px] sm:w-[38px] h-full"
          style={{
            backgroundImage: 'url("/images/cuon-truc.webp")',
            backgroundPosition: 'right center',
            backgroundSize: 'auto 100%',
            backgroundRepeat: 'no-repeat',
          }}
        />
      </div>
      {subtitle ? (
        <p className="sm:hidden font-body text-xs text-text-muted text-center mt-2 leading-relaxed px-2">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
