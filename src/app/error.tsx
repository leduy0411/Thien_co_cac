'use client';

import Link from 'next/link';

export default function GlobalSegmentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16">
      <div className="max-w-lg w-full rounded border border-metal/50 bg-bg-elevated p-6 sm:p-10 text-center space-y-5">
        <p className="font-ritual text-xs tracking-[0.25em] uppercase text-accent-text">
          GIÁN ĐOẠN KHÍ CỤ
        </p>
        <h1 className="font-heading text-3xl font-bold text-surface-text">
          Đã Xảy Ra Trục Trặc Khi Hiển Thị
        </h1>
        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          Bàn tính hoặc la bàn tạm thời gặp trở ngại ngoài dự kiến. Bạn có thể thử nạp lại trang
          hoặc quay về Cổng Chọn Đông – Tây.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium cursor-pointer"
          >
            Thử Tải Lại
          </button>
          <Link
            href="/"
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded border border-metal/55 bg-bg text-surface-text text-sm font-medium"
          >
            Về Cổng Chọn
          </Link>
        </div>
      </div>
    </section>
  );
}
