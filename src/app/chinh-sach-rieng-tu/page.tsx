import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chính Sách Riêng Tư',
  description:
    'Chính sách bảo mật và quyền riêng tư của Thiên Cơ Các: tính toán ngay trên thiết bị, không lưu hồ sơ cá nhân trên máy chủ.',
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
            1. Không lưu trữ hồ sơ cá nhân trên máy chủ
          </h2>
          <p>
            Thiên Cơ Các không vận hành cơ sở dữ liệu lưu hồ sơ cá nhân trên máy chủ. Khi bạn nhập ngày, giờ
            sinh để lập lá số Tử Vi hay Bát Tự, phép tính diễn ra trực tiếp ngay trên trình duyệt của thiết bị bạn.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            2. Lưu trữ riêng tư ngay trên thiết bị của bạn
          </h2>
          <p>
            Lịch sử lá số và quẻ dịch đã tra cứu <strong>chỉ lưu riêng tư trên thiết bị này, không gửi lên máy chủ</strong>.
            Bạn có toàn quyền xóa từng hồ sơ hoặc xóa toàn bộ lịch sử bất kỳ lúc nào ngay trên giao diện công cụ.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            3. Lưu ý khi chủ động tạo liên kết chia sẻ kết quả
          </h2>
          <p>
            Khi bạn bấm tạo liên kết chia sẻ kết quả, ảnh xem trước mạng xã hội chỉ hiển thị phần luận giải tóm tắt
            (như Can Chi, Bản Mệnh, tên Quẻ) chứ tuyệt đối không in ngày sinh lên mặt ảnh. Tuy nhiên, bản thân địa chỉ
            liên kết chia sẻ vẫn mang thông tin ngày giờ sinh để mở lại đúng lá số khi người nhận bấm vào, vì vậy bạn
            nên cân nhắc trước khi đăng công khai liên kết có thông tin sinh cá nhân lên mạng xã hội.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold text-metal">
            4. Bảo vệ riêng tư trong thống kê truy cập
          </h2>
          <p>
            Nếu hệ thống gắn công cụ đo lường lượt xem tổng quan, toàn bộ phần đuôi liên kết chứa thông tin ngày, giờ
            sinh đều được loại bỏ hoàn toàn trước khi ghi nhận thống kê ẩn danh.
          </p>
        </div>
      </div>
    </section>
  );
}
