'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Hiệu ứng hiện nội dung "mực loang":
 * dùng mask radial-gradient mở rộng từ tâm ra ngoài trong 700ms khi cuộn tới (chạy 1 lần).
 * - Tôn trọng `prefers-reduced-motion: reduce` (hiện ngay lập tức qua cả CSS và JS).
 * - Không bao giờ kẹt ở trạng thái ẩn nếu khối đã trong vùng nhìn hoặc IntersectionObserver không kích hoạt.
 */
export function InkBloomReveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [doneMask, setDoneMask] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => {
        setRevealed(true);
        setDoneMask(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let doneTimer: number | null = null;
    let triggered = false;
    const triggerBloom = () => {
      if (triggered) return;
      triggered = true;
      setRevealed(true);
      doneTimer = window.setTimeout(() => setDoneMask(true), 760);
    };

    if (el.getBoundingClientRect().top <= window.innerHeight + 60) {
      const raf = window.requestAnimationFrame(triggerBloom);
      return () => {
        window.cancelAnimationFrame(raf);
        if (doneTimer !== null) window.clearTimeout(doneTimer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          triggerBloom();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      if (el.getBoundingClientRect().top <= window.innerHeight + 80) {
        triggerBloom();
        observer.disconnect();
        window.removeEventListener('scroll', onScrollFallback);
      }
    };
    window.addEventListener('scroll', onScrollFallback, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`ink-bloom-box ${
        !revealed
          ? 'opacity-0'
          : doneMask
            ? 'opacity-100'
            : 'ink-bloom-active'
      } ${className}`}
    >
      {children}
    </div>
  );
}
