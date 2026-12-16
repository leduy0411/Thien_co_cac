'use client';

import Link from 'next/link';
import { BrandLogo } from '@/components/shell/BrandLogo';
import { FooterHorizon } from '@/components/shell/FooterHorizon';
import { useAudio } from '@/components/audio/AudioProvider';

const FOOTER_LINKS = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Chính sách riêng tư', href: '/chinh-sach-rieng-tu' },
  { label: 'Điều khoản', href: '/dieu-khoan' },
  { label: 'Liên hệ', href: '/lien-he' },
] as const;

export function SiteFooter() {
  const { isMuted, setAudioMuted } = useAudio();

  return (
    <footer className="relative safe-bottom">
      {/* Chân trời núi sương & câu Đại Tượng Kinh Dịch nối liền mạch từ nền giấy tối sang --bg */}
      <FooterHorizon />

      <div className="bg-bg">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-4 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
            <BrandLogo compact showSubtitle={false} />
            <p>
              Nội dung mang tính tham khảo văn hóa, giải trí. Dữ liệu tra cứu không gửi lên máy chủ.
            </p>
          </div>

          <div className="flex flex-col sm:items-end items-center gap-2">
            <nav aria-label="Liên kết pháp lý" className="flex flex-wrap items-center justify-center gap-2">
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="touch-target inline-flex items-center px-2 text-text-muted hover:text-moon underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Điều khiển âm thanh kín đáo ở chân trang (đáp ứng nhu cầu tắt tiếng & khả năng truy cập) */}
            <div
              role="group"
              aria-label="Điều khiển âm thanh"
              className="inline-flex items-center gap-1.5 text-sm text-text-muted"
            >
              <span>Âm thanh:</span>
              <button
                type="button"
                aria-pressed={!isMuted}
                onClick={() => setAudioMuted(false)}
                className={`px-1.5 py-1 rounded transition-colors cursor-pointer ${
                  !isMuted
                    ? 'text-moon font-medium underline underline-offset-4 decoration-jade/70'
                    : 'text-text-muted hover:text-moon'
                }`}
              >
                Bật
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                aria-pressed={isMuted}
                onClick={() => setAudioMuted(true)}
                className={`px-1.5 py-1 rounded transition-colors cursor-pointer ${
                  isMuted
                    ? 'text-moon font-medium underline underline-offset-4 decoration-jade/70'
                    : 'text-text-muted hover:text-moon'
                }`}
              >
                Tắt
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
