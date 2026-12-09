'use client';

import React, { useEffect, useRef, useState } from 'react';

interface PauseWhenOffscreenProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
  rootMargin?: string;
}

/**
 * Dùng IntersectionObserver gắn `data-offscreen="true"` khi khối thật sự ra khỏi màn hình
 * (`rootMargin: 100px 0px`), giúp tạm dừng vòng lặp vô hạn và chạy lại ngay khi cuộn quay về.
 */
export function PauseWhenOffscreen({
  children,
  className = '',
  label = 'section',
  rootMargin = '100px 0px',
}: PauseWhenOffscreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextOffscreen = !entry.isIntersecting;
        setOffscreen((prev) => {
          if (prev !== nextOffscreen && process.env.NODE_ENV === 'development') {
            console.debug(
              `[Thiên Cơ Các Motion] ${label}: ${nextOffscreen ? 'paused (offscreen)' : 'running (visible)'}`
            );
          }
          return nextOffscreen;
        });
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [label, rootMargin]);

  return (
    <div
      ref={containerRef}
      data-offscreen={offscreen ? 'true' : 'false'}
      className={className}
    >
      {children}
    </div>
  );
}
