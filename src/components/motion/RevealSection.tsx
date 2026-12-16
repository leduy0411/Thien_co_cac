'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  /** Độ trễ hiển thị (ms), tối đa 600ms theo quy tắc hiệu năng */
  delayMs?: number;
}

/**
 * Hiện dần khi cuộn dùng IntersectionObserver, chỉ kích hoạt một lần duy nhất:
 * opacity 0 -> 1, translateY 16px -> 0 trong 500ms.
 * - Tôn trọng `prefers-reduced-motion: reduce` (hiển thị ngay lập tức qua cả CSS lẫn JS).
 * - Tự mở ngay nếu khối đã nằm trong/trên vùng nhìn thấy hoặc khi IntersectionObserver không kích hoạt.
 */
export function RevealSection({
  children,
  className = '',
  delayMs = 0,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const revealNow = () => setVisible(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(revealNow);
      return () => window.cancelAnimationFrame(frame);
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 80) {
      const frame = window.requestAnimationFrame(revealNow);
      return () => window.cancelAnimationFrame(frame);
    }

    let revealed = false;
    const trigger = () => {
      if (revealed) return;
      revealed = true;
      revealNow();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          trigger();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '100px 0px 100px 0px' }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      const r = el.getBoundingClientRect();
      if (r.top <= window.innerHeight + 100) {
        trigger();
        observer.disconnect();
        window.removeEventListener('scroll', onScrollFallback);
      }
    };
    window.addEventListener('scroll', onScrollFallback, { passive: true });

    // An toàn tuyệt đối: nếu trình duyệt không phát sự kiện observer sau thời gian chờ, vẫn hiện nội dung
    const safetyTimer = window.setTimeout(() => {
      if (el.getBoundingClientRect().top <= window.innerHeight * 1.6) {
        trigger();
        observer.disconnect();
      }
    }, 1500);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const clampedDelay = Math.max(0, Math.min(delayMs, 600));

  return (
    <div
      ref={ref}
      style={{
        transitionProperty: 'opacity, transform',
        transitionDuration: '500ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: visible ? `${clampedDelay}ms` : '0ms',
      }}
      className={`reveal-section-box ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Mục thẻ nối tiếp nhau khi cuộn: mỗi thẻ trễ 60ms, tổng độ trễ tối đa 600ms.
 */
export function RevealStaggerItem({
  index,
  children,
  className = '',
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <RevealSection delayMs={Math.min(index * 60, 600)} className={className}>
      {children}
    </RevealSection>
  );
}
