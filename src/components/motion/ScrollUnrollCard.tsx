'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface ScrollUnrollCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Thẻ nội dung dạng "cuộn trục" với 2 thanh trục gỗ tối ở trên và dưới:
 * khi người dùng cuộn tới sẽ mở dần theo chiều dọc (scaleY + opacity, 600ms).
 * Tôn trọng prefers-reduced-motion: mở sẵn toàn phần ngay lập tức.
 */
export function ScrollUnrollCard({
  children,
  className = '',
}: ScrollUnrollCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [unrolled, setUnrolled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setUnrolled(true));
      return () => window.cancelAnimationFrame(raf);
    }

    if (el.getBoundingClientRect().top <= window.innerHeight + 60) {
      const raf = window.requestAnimationFrame(() => setUnrolled(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          setUnrolled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      if (el.getBoundingClientRect().top <= window.innerHeight + 80) {
        setUnrolled(true);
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

  return (
    <div ref={ref} className={className}>
      {/* Thanh trục gỗ tối phía trên kèm đầu núm ngọc bích */}
      <div
        aria-hidden="true"
        className="relative mx-0.5 h-3.5 rounded-full bg-gradient-to-b from-[#1e2633] via-[#101622] to-[#070b14] border border-jade/35 shadow-[0_3px_10px_rgba(5,8,15,0.75)] flex items-center justify-between px-1.5"
      >
        <span className="w-3 h-2 rounded-full bg-gradient-to-r from-jade-deep to-jade/80 shadow-[0_0_6px_rgba(111,211,193,0.4)]" />
        <span className="h-px flex-1 mx-3 bg-gradient-to-r from-transparent via-jade/35 to-transparent" />
        <span className="w-3 h-2 rounded-full bg-gradient-to-l from-jade-deep to-jade/80 shadow-[0_0_6px_rgba(111,211,193,0.4)]" />
      </div>

      {/* Thân cuộn trục mở dần theo chiều dọc (scaleY + opacity, 600ms) */}
      <div
        style={{
          transformOrigin: 'top center',
          transform: unrolled ? 'scaleY(1)' : 'scaleY(0.88)',
          opacity: unrolled ? 1 : 0,
          transitionProperty: 'transform, opacity',
          transitionDuration: '600ms',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="scroll-unroll-body ink-card mx-2 px-5 py-5 sm:px-7 sm:py-7 will-change-transform"
      >
        <div className="relative z-[3]">{children}</div>
      </div>

      {/* Thanh trục gỗ tối phía dưới */}
      <div
        aria-hidden="true"
        className="relative mx-0.5 h-3.5 rounded-full bg-gradient-to-b from-[#1e2633] via-[#101622] to-[#070b14] border border-jade/35 shadow-[0_4px_12px_rgba(5,8,15,0.8)] flex items-center justify-between px-1.5"
      >
        <span className="w-3 h-2 rounded-full bg-gradient-to-r from-jade-deep to-jade/80 shadow-[0_0_6px_rgba(111,211,193,0.4)]" />
        <span className="h-px flex-1 mx-3 bg-gradient-to-r from-transparent via-jade/35 to-transparent" />
        <span className="w-3 h-2 rounded-full bg-gradient-to-l from-jade-deep to-jade/80 shadow-[0_0_6px_rgba(111,211,193,0.4)]" />
      </div>
    </div>
  );
}
