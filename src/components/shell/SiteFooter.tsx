import Link from 'next/link';

const FOOTER_LINKS = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Chính sách riêng tư', href: '/chinh-sach-rieng-tu' },
  { label: 'Điều khoản', href: '/dieu-khoan' },
  { label: 'Liên hệ', href: '/lien-he' },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-metal/35 bg-bg-elevated safe-bottom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
        <div className="text-center sm:text-left space-y-1">
          <p className="font-heading text-sm text-surface-text font-semibold">
            Thiên Cơ Các · Tra cứu Huyền học Đông – Tây miễn phí
          </p>
          <p>
            Nội dung mang tính giải trí, tham khảo. Không lưu trữ dữ liệu cá nhân trên máy chủ (Zero-DB).
          </p>
        </div>

        <nav aria-label="Liên kết pháp lý" className="flex flex-wrap items-center justify-center gap-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="touch-target inline-flex items-center px-2.5 text-text-muted hover:text-surface-text underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
