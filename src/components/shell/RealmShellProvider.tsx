'use client';

import React, { useEffect } from 'react';

/**
 * Khung gốc giữ nền theme Phương Đông và tự đồng bộ trạng thái tab ẩn (`data-page-hidden`)
 * để mọi chuyển động trên trang tự tạm dừng khi người dùng chuyển tab và tự chạy lại khi quay về.
 */
export function RealmShellProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = 'east';
    root.dataset.pageHidden = document.hidden ? 'true' : 'false';

    const handleVisibility = () => {
      const hidden = document.visibilityState === 'hidden' || document.hidden;
      root.dataset.pageHidden = hidden ? 'true' : 'false';
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div
      data-theme="east"
      className="relative z-[var(--z-content)] min-h-dvh flex flex-col text-moon"
    >
      {children}
    </div>
  );
}
