import type { Metadata } from 'next';
import { PortalGateClient } from '@/components/portal/PortalGateClient';

export const metadata: Metadata = {
  title: 'Thiên Cơ Các — Cổng Tra Cứu Huyền Học Đông – Tây Cổ Phong',
  description:
    'Tra cứu miễn phí Tử Vi, Bát Tự, Gieo Quẻ Kinh Dịch, Lịch Vạn Niên và Bản Đồ Sao Chiêm Tinh Phương Tây. Tính toán ngay trên trình duyệt, không lưu dữ liệu máy chủ.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return (
    <section className="flex-1 flex flex-col">
      {/* Tấm hoành phi mở đầu với <h1> và đoạn giới thiệu chuẩn SEO */}
      <div className="border-b border-metal/40 bg-bg-elevated px-4 sm:px-6 py-6 sm:py-8 text-center">
        <div className="max-w-3xl mx-auto space-y-2.5 animate-reveal-once">
          <p className="font-ritual text-xs tracking-[0.25em] uppercase text-metal">
            THIÊN CƠ CÁC · ZERO-DB ESOTERIC ARCHIVE
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-surface-text leading-tight">
            Cổng Giao Thoa Huyền Học Đông – Tây
          </h1>
          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto leading-relaxed">
            Không gian tra cứu lịch pháp, mệnh lý cổ truyền Phương Đông và bản đồ tinh cầu
            Phương Tây. Mọi phép tính thực thi trực tiếp trên thiết bị của bạn, tôn trọng tuyệt
            đối quyền riêng tư.
          </p>
        </div>
      </div>

      {/* Cổng chọn chia đôi 50/50 ngang trên Desktop, dọc trên Mobile */}
      <PortalGateClient />
    </section>
  );
}
