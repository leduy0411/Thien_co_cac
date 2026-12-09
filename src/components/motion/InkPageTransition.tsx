'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Chuyển trang: một vệt bút mực (/images/net-muc.webp) quét ngang màn hình trong 400ms.
 * Không chặn thao tác người dùng (`pointer-events-none`), tự tắt khi bật `prefers-reduced-motion`.
 */
export function InkPageTransition() {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>(pathname);
  const [sweepKey, setSweepKey] = useState<number>(0);

  useEffect(() => {
    if (prevPathnameRef.current === pathname) {
      return;
    }
    prevPathnameRef.current = pathname;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const raf = window.requestAnimationFrame(() => {
      setSweepKey((k) => k + 1);
    });
    const clearTimer = window.setTimeout(() => {
      setSweepKey(0);
    }, 430);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(clearTimer);
    };
  }, [pathname]);

  if (sweepKey === 0) {
    return null;
  }

  return (
    <div
      key={sweepKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden flex items-center"
    >
      <div
        className="animate-page-ink-sweep ink-stroke-bold w-[120vw] h-[42vh]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(10, 15, 26, 0.92) 20%, rgba(46, 125, 115, 0.72) 50%, rgba(111, 211, 193, 0.45) 70%, transparent 100%)',
        }}
      />
    </div>
  );
}
