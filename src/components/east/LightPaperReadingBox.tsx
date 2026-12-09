import React from 'react';

export interface LightPaperReadingBoxProps {
  children: React.ReactNode;
  className?: string;
  /** Hiển thị thêm khung góc nét mực trích từ net-muc.webp (dành cho khung lời quẻ) */
  inkCornerFrame?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

/**
 * Khung đọc nội dung dài yên tĩnh trên nền giấy ngà cổ (giay-sang.webp):
 * - Phủ lớp rgba(244,236,216,0.35) làm dịu vết ố, chữ mực tối #1C1B22 (tương phản > 12:1).
 * - Đầu và chân khung dùng mep-giay.webp làm mask tạo mép giấy rách tự nhiên (trên thẳng, dưới lật dọc).
 * - Tuyệt đối YÊN TĨNH: không hạt bay, không chuyển động nền.
 */
export function LightPaperReadingBox({
  children,
  className = '',
  inkCornerFrame = false,
  ariaLabel,
  ariaLabelledBy,
}: LightPaperReadingBoxProps) {
  return (
    <section
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={`relative my-2 ${className}`}
    >
      {/* Mép giấy rách phía trên (mep-giay.webp dùng thẳng) */}
      <div
        aria-hidden="true"
        className="pointer-events-none torn-paper-edge w-full h-5 sm:h-6 -mb-px"
      />

      {/* Thân giấy ngà đọc nội dung dài */}
      <div className="light-paper-surface relative px-4 py-6 sm:px-8 sm:py-8 shadow-[0_14px_34px_-16px_rgba(5,8,15,0.75)]">
        {/* Tùy chọn 4 góc nét mực kích thước cố định trích từ net-muc.webp (không kéo méo theo chiều cao) */}
        {inkCornerFrame ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none ink-corner-piece absolute top-2 left-2 w-10 h-10 sm:w-12 sm:h-12 bg-[#1c1b22]/30"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none ink-corner-piece absolute top-2 right-2 w-10 h-10 sm:w-12 sm:h-12 bg-[#1c1b22]/30 scale-x-[-1]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none ink-corner-piece absolute bottom-2 left-2 w-10 h-10 sm:w-12 sm:h-12 bg-[#1c1b22]/30 scale-y-[-1]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none ink-corner-piece absolute bottom-2 right-2 w-10 h-10 sm:w-12 sm:h-12 bg-[#1c1b22]/30 scale-[-1]"
            />
          </>
        ) : null}

        <div className="relative z-[1] text-[#1c1b22]">{children}</div>
      </div>

      {/* Mép giấy rách phía dưới (mep-giay.webp lật dọc) */}
      <div
        aria-hidden="true"
        className="pointer-events-none torn-paper-edge w-full h-5 sm:h-6 -mt-px scale-y-[-1]"
      />
    </section>
  );
}
