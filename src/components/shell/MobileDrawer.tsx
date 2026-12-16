'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { BrandLogo } from '@/components/shell/BrandLogo';

export interface NavItem {
  label: string;
  href: string;
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  navItems: readonly NavItem[];
}

const LEGAL_LINKS: readonly NavItem[] = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Chính sách riêng tư', href: '/chinh-sach-rieng-tu' },
  { label: 'Điều khoản sử dụng', href: '/dieu-khoan' },
  { label: 'Liên hệ', href: '/lien-he' },
];

export function MobileDrawer({ open, onClose, navItems }: MobileDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[var(--z-dropdown)] lg:hidden transition-opacity duration-200 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Nền phủ tối tuyệt đối KHÔNG dùng backdrop-filter */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/80"
        aria-hidden="true"
      />

      <aside
        id="mobile-realm-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Ngăn điều hướng di động"
        className={`absolute top-0 right-0 h-dvh w-[min(86vw,340px)] bg-surface border-l border-jade/25 flex flex-col justify-between safe-top safe-bottom transition-transform duration-250 ease-out shadow-[-16px_0_40px_rgba(5,8,15,0.85)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-4 py-4 border-b border-jade/18">
            <BrandLogo compact showSubtitle={false} />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng ngăn điều hướng"
              className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-3 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Danh sách liên kết Huyền học Phương Đông */}
          <nav aria-label="Điều hướng chính trên di động" className="p-4 space-y-1">
            <p className="px-2.5 pb-2 tcc-eyebrow">
              Đại Sảnh &amp; Thư Khố Phương Đông
            </p>
            <Link
              href="/"
              onClick={onClose}
              className="touch-target flex items-center px-3 py-2 rounded-lg text-base font-heading text-moon border border-transparent hover:border-jade/30 hover:bg-surface-raised/65 transition-colors"
            >
              Đại Sảnh Trang Chủ
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="touch-target flex items-center px-3 py-2 rounded-lg text-base font-heading text-moon border border-transparent hover:border-jade/30 hover:bg-surface-raised/65 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Chân ngăn kéo: Pháp lý */}
        <div className="px-4 pt-3 border-t border-jade/16">
          <div className="grid grid-cols-2 gap-1">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="touch-target flex items-center px-2 text-xs text-text-muted hover:text-moon transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <p className="mt-2 px-2 text-xs text-text-muted">
            Nội dung mang tính tham khảo văn hóa, giải trí.
          </p>
        </div>
      </aside>
    </div>
  );
}
