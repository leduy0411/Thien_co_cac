'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/shell/BrandLogo';
import { FooterHorizon } from '@/components/shell/FooterHorizon';
import { useRealmShell } from '@/components/shell/RealmShellProvider';

const FOOTER_LINKS = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Chính sách riêng tư', href: '/chinh-sach-rieng-tu' },
  { label: 'Điều khoản', href: '/dieu-khoan' },
  { label: 'Liên hệ', href: '/lien-he' },
] as const;

export function SiteFooter() {
  const { motionReduced, toggleMotion } = useRealmShell();

  return (
    <footer className="relative safe-bottom">
      {/* Chân trời núi sương & câu Đại Tượng Kinh Dịch nối liền mạch từ nền giấy tối sang --bg */}
      <FooterHorizon />

      <div className="bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
          <BrandLogo compact showSubtitle={false} />
          <p>
            Nội dung mang tính tham khảo văn hóa, giải trí. Dữ liệu tra cứu không gửi lên máy chủ.
          </p>
        </div>

        {/* Lựa chọn: Âm thanh nền & Hiệu ứng chuyển động */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={!motionReduced}
            aria-label={
              motionReduced
                ? 'Hiệu ứng chuyển động đang ở mức nhẹ, bấm để bật đầy đủ'
                : 'Hiệu ứng chuyển động đang bật, bấm để chuyển sang mức nhẹ'
            }
            className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-jade/25 bg-surface/60 text-xs text-text-muted hover:text-moon hover:border-jade/55 transition-colors cursor-pointer"
          >
            <Sparkles
              className={`w-3.5 h-3.5 ${motionReduced ? 'text-text-muted' : 'text-jade'}`}
              aria-hidden="true"
            />
            <span>
              Hiệu ứng chuyển động:{' '}
              <strong className={motionReduced ? 'text-moon' : 'text-jade'}>
                {motionReduced ? 'Tối giản' : 'Đang bật'}
              </strong>
            </span>
          </button>
        </div>

        <nav aria-label="Liên kết pháp lý" className="flex flex-wrap items-center justify-center gap-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="touch-target inline-flex items-center px-2.5 text-text-muted hover:text-moon underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        </div>
      </div>
    </footer>
  );
}
