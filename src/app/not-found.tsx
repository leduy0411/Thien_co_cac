import Link from 'next/link';
import { CompassRoseSvg } from '@/components/ornaments/AntiqueOrnaments';

export default function NotFoundPage() {
  return (
    <section className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16">
      <div className="max-w-lg w-full rounded border border-metal/50 bg-bg-elevated p-6 sm:p-10 text-center space-y-5">
        <CompassRoseSvg className="w-12 h-12 mx-auto text-metal" />
        <p className="font-ritual text-xs tracking-[0.25em] uppercase text-metal">
          404 · KHÔNG TÌM THẤY TRANG
        </p>
        <h1 className="font-heading text-3xl font-bold text-surface-text">
          Lạc Bước Giữa Tinh Hà
        </h1>
        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          Cuộn thư hoặc bản đồ sao bạn tìm kiếm không tồn tại hoặc đã chuyển sang cung vị khác.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
          >
            Về Cổng Chọn
          </Link>
          <Link
            href="/phuong-dong"
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded border border-metal/55 bg-bg text-surface-text text-sm font-medium"
          >
            Sảnh Phương Đông
          </Link>
          <Link
            href="/phuong-tay"
            className="touch-target w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded border border-metal/55 bg-bg text-surface-text text-sm font-medium"
          >
            Sảnh Phương Tây
          </Link>
        </div>
      </div>
    </section>
  );
}
