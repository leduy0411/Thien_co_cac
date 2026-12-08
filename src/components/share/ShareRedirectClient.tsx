'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export function ShareRedirectClient({
  targetHref,
  toolName,
}: {
  targetHref: string;
  toolName: string;
}) {
  const router = useRouter();

  useEffect(() => {
    router.replace(targetHref);
  }, [router, targetHref]);

  return (
    <div className="max-w-lg w-full rounded border border-metal/55 bg-bg-elevated p-6 sm:p-8 text-center space-y-4">
      <p className="font-ritual text-xs uppercase tracking-[0.22em] text-metal">
        THIÊN CƠ CÁC · CHIA SẺ KẾT QUẢ
      </p>
      <h1 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
        Đang Mở {toolName}
      </h1>
      <p className="text-sm text-text-muted leading-relaxed">
        Trình duyệt sẽ tự động đưa bạn tới bảng kết quả đầy đủ. Nếu trang chưa tự chuyển, vui
        lòng bấm nút bên dưới.
      </p>
      <div className="pt-2">
        <Link
          href={targetHref}
          className="touch-target inline-flex items-center justify-center gap-2 px-6 py-3 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold"
        >
          <span>Mở {toolName}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
      <p className="text-[11px] text-text-muted">
        Nội dung mang tính giải trí, tham khảo.
      </p>
    </div>
  );
}
