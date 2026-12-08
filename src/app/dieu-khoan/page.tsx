import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Điều Khoản Sử Dụng',
  description: 'Điều khoản sử dụng và tuyên bố miễn trừ trách nhiệm cho các công cụ tra cứu tại Thiên Cơ Các.',
  alternates: {
    canonical: '/dieu-khoan',
  },
};

export default function TermsPage() {
  return (
    <section className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal">Pháp Lý &amp; Quy Ước</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Điều Khoản Sử Dụng
        </h1>
      </header>

      <div className="space-y-5 text-sm sm:text-base text-surface-text leading-relaxed">
        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            1. Mục đích giải trí và tham khảo văn hóa
          </h2>
          <p>
            Toàn bộ kết quả tính toán, biểu đồ và bài luận giải trên Thiên Cơ Các <strong>mang tính giải trí,
            tham khảo</strong> về mặt văn hóa và chiêm nghiệm cá nhân. Nội dung trên website không phải là lời khuyên
            y khoa, tâm lý trị liệu, tài chính, đầu tư hay tư vấn pháp lý.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            2. Quyền sử dụng miễn phí
          </h2>
          <p>
            Người dùng được tự do tra cứu, tải thẻ ảnh chia sẻ cho mục đích cá nhân phi thương mại. Vui lòng không
            sử dụng công cụ tự động gây quá tải hạ tầng hoặc sao chép nguyên văn kho nội dung luận giải gốc của dự án.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            3. Khác biệt trường phái học thuật
          </h2>
          <p>
            Các bộ môn Tử Vi, Bát Tự, Kinh Dịch và Chiêm Tinh Phương Tây tồn tại nhiều trường phái an sao, chia nhà
            và quy ước giờ sinh khác nhau. Thiên Cơ Các cung cấp rõ tùy chọn cấu hình và cảnh báo biên thời gian để
            người dùng chủ động đối chiếu.
          </p>
        </div>
      </div>
    </section>
  );
}
