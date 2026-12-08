import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Liên Hệ',
  description: 'Thông tin liên hệ, góp ý học thuật và báo lỗi kỹ thuật cho Thiên Cơ Các.',
  alternates: {
    canonical: '/lien-he',
  },
};

export default function ContactPage() {
  return (
    <section className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal">Thư Tín &amp; Góp Ý</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Liên Hệ Thiên Cơ Các
        </h1>
      </header>

      <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
        <p>
          Chúng tôi luôn trân trọng mọi ý kiến đóng góp về độ chính xác lịch pháp, thuật toán thiên văn,
          cũng như phản hồi về trải nghiệm đọc trên các thiết bị di động.
        </p>

        <div className="rounded border border-metal/45 bg-bg-elevated p-5 space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            Kênh tiếp nhận phản hồi
          </h2>
          <p className="text-text-muted text-sm">
            · Thư điện tử góp ý &amp; báo lỗi kỹ thuật:{' '}
            <span className="text-surface-text font-medium">lienhe@thiencocac.example.com</span>
          </p>
          <p className="text-text-muted text-sm">
            · Khi báo cáo sai lệch lá số hoặc bản đồ sao, vui lòng đính kèm đường dẫn tham số công cụ (hoặc ảnh chụp
            cấu hình múi giờ / chế độ Giờ Tý / hệ Nhà) để đội ngũ kỹ thuật kiểm chứng nhanh chóng.
          </p>
        </div>
      </div>
    </section>
  );
}
