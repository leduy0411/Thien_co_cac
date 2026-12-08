'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Volume2, VolumeX, X } from 'lucide-react';
import type { RealmTheme } from '@/lib/theme-tokens';
import { CompassRoseSvg, LanternSvg } from '@/components/ornaments/AntiqueOrnaments';

export interface NavItem {
  label: string;
  href: string;
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  activeRealm: RealmTheme;
  isPortalHome: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSwitchRealm: () => void;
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
  activeRealm,
  isPortalHome,
  soundEnabled,
  onToggleSound,
  onSwitchRealm,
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

  const targetRealmLabel = activeRealm === 'east' ? 'Phương Tây' : 'Phương Đông';

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-40 md:hidden transition-opacity duration-200 ${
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
        {/* Đầu ngăn kéo có đèn lồng đung đưa & nút đóng 44x44 */}
        <div>
          <div className="flex items-center justify-between px-4 py-3 border-b border-metal/35">
            <div className="flex items-center gap-2.5">
              <LanternSvg className="w-6 h-10 text-metal animate-lantern shrink-0" />
              <div>
                <p className="font-heading text-lg font-semibold text-surface-text leading-tight">
                  Thiên Cơ Các
                </p>
                <p className="text-xs text-text-muted">
                  {isPortalHome
                    ? 'Cổng Giao Thoa Đông – Tây'
                    : activeRealm === 'east'
                      ? 'Phân khu Huyền Học Phương Đông'
                      : 'Phân khu Chiêm Tinh Phương Tây'}
                </p>
              </div>
            </div>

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

          {/* Cụm công tắc Đông ⇄ Tây và Âm thanh */}
          <div className="p-4 space-y-2.5 border-b border-metal/25">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchRealm();
              }}
              className="touch-target w-full px-4 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-medium text-sm flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                <span>Đông ⇄ Tây · Sang {targetRealmLabel}</span>
              </span>
              <CompassRoseSvg className="w-5 h-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="touch-target w-full px-4 py-2.5 rounded border border-metal/50 bg-bg text-surface-text text-sm flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-metal" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-text-muted" aria-hidden="true" />
                )}
                <span>Âm thanh cổ phong</span>
              </span>
              <span className="text-xs font-medium text-metal">
                {soundEnabled ? 'Đang bật' : 'Đang tắt'}
              </span>
            </button>
          </div>

          {/* Danh sách liên kết phân khu */}
          <nav aria-label="Điều hướng chính trên di động" className="p-4 space-y-1">
            <p className="px-2 pb-1 text-xs uppercase tracking-wider text-metal font-medium">
              Lối vào & Công cụ
            </p>
            {navItems.map((item) => (
              <Link
                key={item.href + item.label}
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
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </aside>
    </div>
  );
}
