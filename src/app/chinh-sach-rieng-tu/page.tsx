import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chính Sách Riêng Tư',
  description: 'Chính sách quyền riêng tư Zero-DB của Thiên Cơ Các: lưu trữ cục bộ trên thiết bị và lưu ý bảo mật khi chia sẻ liên kết.',
  alternates: {
    canonical: '/chinh-sach-rieng-tu',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-2 border-b border-metal/35 pb-5">
        <p className="text-xs uppercase tracking-widest text-metal">Pháp Lý &amp; Bảo Mật</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
          Chính Sách Riêng Tư
        </h1>
      </header>

      <div className="space-y-5 text-sm sm:text-base text-surface-text leading-relaxed">
        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            1. Kiến trúc không cơ sở dữ liệu (Zero-DB)
          </h2>
          <p>
            Thiên Cơ Các không vận hành cơ sở dữ liệu lưu hồ sơ cá nhân trên máy chủ. Khi bạn nhập ngày, giờ
            hoặc nơi sinh để lập lá số hay bản đồ sao, phép tính diễn ra ngay trên trình duyệt của thiết bị bạn.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            2. Lưu trữ cục bộ trên máy của bạn (localStorage)
          </h2>
          <p>
            Lịch sử tra cứu và tùy chọn phân khu gần nhất <strong>chỉ lưu trên máy bạn</strong> thông qua
            bộ nhớ trình duyệt (<code>localStorage</code>). Bạn có toàn quyền xóa từng hồ sơ hoặc xóa toàn bộ
            bất kỳ lúc nào ngay trên giao diện công cụ.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            3. Lưu ý khi tạo liên kết chia sẻ &amp; ảnh xem trước (/chia-se, /og)
          </h2>
          <p>
            Khi bạn chủ động tạo liên kết chia sẻ kết quả, ảnh xem trước mạng xã hội (<code>/og</code>) chỉ in
            kết quả tóm tắt (ví dụ Can Chi, Mệnh) chứ không in ngày sinh lên mặt ảnh. Tuy nhiên, bản thân địa chỉ
            URL của liên kết chia sẻ và URL yêu cầu ảnh <code>/og</code> vẫn chứa các tham số ngày/giờ sinh để
            máy chủ kết xuất ảnh động, nên chuỗi URL này có thể xuất hiện trong nhật ký truy cập máy chủ (server logs)
            của hạ tầng lưu trữ web. Hãy cân nhắc trước khi đăng công khai liên kết chia sẻ có thông tin sinh của bạn.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            4. Thống kê truy cập ẩn danh
          </h2>
          <p>
            Nếu hệ thống gắn công cụ đo lường lưu lượng, toàn bộ phần tham số truy vấn (<code>query string</code>)
            chứa thông tin ngày/giờ sinh sẽ bị loại bỏ hoàn toàn trước khi ghi nhận đường dẫn trang.
          </p>
        </div>
      </div>
    </section>
  );
}
