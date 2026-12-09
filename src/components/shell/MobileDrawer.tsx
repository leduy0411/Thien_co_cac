'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { BrandLogo } from '@/components/shell/BrandLogo';

export interface NavItem {
  label: string;
  href: string;
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  motionReduced: boolean;
  onToggleMotion: () => void;
  navItems: readonly NavItem[];
}

const LEGAL_LINKS: readonly NavItem[] = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Chính sách riêng tư', href: '/chinh-sach-rieng-tu' },
  { label: 'Điều khoản sử dụng', href: '/dieu-khoan' },
  { label: 'Liên hệ', href: '/lien-he' },
];

export function MobileDrawer({
  open,
  onClose,
  soundEnabled,
  onToggleSound,
  motionReduced,
  onToggleMotion,
  navItems,
}: MobileDrawerProps) {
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
      className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-200 ${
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
        className={`absolute top-0 right-0 h-dvh w-[min(86vw,340px)] bg-bg-elevated border-l border-metal/60 flex flex-col justify-between safe-top safe-bottom transition-transform duration-250 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-4 py-3 border-b border-jade/25">
            <BrandLogo compact showSubtitle={false} />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng ngăn điều hướng"
              className="touch-target inline-flex items-center justify-center rounded border border-metal/50 text-surface-text"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Công tắc Âm thanh & Hiệu ứng chuyển động */}
          <div className="p-4 border-b border-metal/25 space-y-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled ? 'Tắt âm thanh nền' : 'Bật âm thanh nền thư giãn'
              }
              className={`touch-target w-full px-4 py-2.5 rounded border bg-bg text-surface-text text-sm flex items-center justify-between cursor-pointer ${
                soundEnabled ? 'border-gold/80' : 'border-metal/50'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2
                    className="w-4 h-4 text-gold animate-sound-pulse"
                    aria-hidden="true"
                  />
                ) : (
                  <VolumeX className="w-4 h-4 text-text-muted" aria-hidden="true" />
                )}
                <span>Âm thanh nền thư giãn</span>
              </span>
              <span className="text-xs font-medium text-gold">
                {soundEnabled ? 'Đang bật' : 'Đang tắt'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMotion}
              aria-pressed={!motionReduced}
              aria-label={
                motionReduced
                  ? 'Hiệu ứng chuyển động đang tối giản, bấm để bật đầy đủ'
                  : 'Hiệu ứng chuyển động đang bật, bấm để giảm chuyển động'
              }
              className={`touch-target w-full px-4 py-2.5 rounded border bg-bg text-surface-text text-sm flex items-center justify-between cursor-pointer ${
                !motionReduced ? 'border-jade/70' : 'border-metal/50'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles
                  className={`w-4 h-4 ${!motionReduced ? 'text-jade' : 'text-text-muted'}`}
                  aria-hidden="true"
                />
                <span>Hiệu ứng chuyển động</span>
              </span>
              <span className={`text-xs font-medium ${!motionReduced ? 'text-jade' : 'text-text-muted'}`}>
                {motionReduced ? 'Tối giản' : 'Đang bật'}
              </span>
            </button>
          </div>

          {/* Danh sách liên kết Huyền học Phương Đông */}
          <nav aria-label="Điều hướng chính trên di động" className="p-4 space-y-1">
            <p className="px-2 pb-1 text-xs uppercase tracking-wider text-metal font-medium">
              Đại Sảnh &amp; Thư Khố Phương Đông
            </p>
            <Link
              href="/"
              onClick={onClose}
              className="touch-target flex items-center px-3 py-2 rounded text-base font-heading text-surface-text border border-transparent hover:border-metal/40"
            >
              Đại Sảnh Trang Chủ
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="touch-target flex items-center px-3 py-2 rounded text-base font-heading text-surface-text border border-transparent hover:border-metal/40"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Chân ngăn kéo: Pháp lý */}
        <div className="px-4 pt-3 border-t border-metal/25">
          <div className="grid grid-cols-2 gap-1">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="touch-target flex items-center px-2 text-xs text-text-muted hover:text-surface-text"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <p className="mt-2 px-2 text-[11px] text-text-muted">
            Nội dung mang tính tham khảo văn hóa, giải trí.
          </p>
        </div>
      </aside>
    </div>
  );
}
