'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Volume2, VolumeX } from 'lucide-react';
import { useRealmShell } from '@/components/shell/RealmShellProvider';
import { MobileDrawer, type NavItem } from '@/components/shell/MobileDrawer';
import { BrandLogo } from '@/components/shell/BrandLogo';
import { LanternSvg } from '@/components/ornaments/AntiqueOrnaments';

export const EASTERN_HEADER_NAV: readonly NavItem[] = [
  { label: 'Tử Vi', href: '/phuong-dong/tu-vi' },
  { label: 'Bát Tự', href: '/phuong-dong/bat-tu' },
  { label: 'Gieo Quẻ', href: '/phuong-dong/gieo-que' },
  { label: 'Lịch Vạn Niên', href: '/phuong-dong/lich-van-nien' },
  { label: '12 Con Giáp', href: '/phuong-dong/con-giap' },
  { label: '14 Chính Tinh', href: '/phuong-dong/sao' },
];

export function RealmHeader() {
  const pathname = usePathname();
  const { soundEnabled, toggleSound, motionReduced, toggleMotion } =
    useRealmShell();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-bg/95 border-b border-jade/20 safe-top">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Thương hiệu thư pháp 天機閣 + Thiên Cơ Các serif & Đèn lồng đung đưa */}
          <div className="flex items-center gap-2.5 min-w-0">
            <LanternSvg className="w-5 h-9 text-jade animate-lantern shrink-0" />
            <Link
              href="/"
              className="touch-target inline-flex items-center focus-visible:rounded"
            >
              <BrandLogo />
            </Link>
          </div>

          {/* Điều hướng trực tiếp 6 mục Huyền học: mục đang chọn có nét bút mực gạch dưới, KHÔNG dùng khung hộp */}
          <nav
            aria-label="Điều hướng Huyền học Phương Đông"
            className="hidden lg:flex items-center gap-1.5"
          >
            {EASTERN_HEADER_NAV.map((item) => {
              const isActive =
                pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative touch-target inline-flex flex-col items-center justify-center px-3 py-1.5 text-sm font-medium transition-colors duration-300 ${
                    isActive
                      ? 'text-jade font-semibold'
                      : 'text-moon/85 hover:text-jade'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`nav-ink-underline absolute inset-x-1.5 bottom-1 transition-opacity duration-300 ${
                      isActive
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-45'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Cụm Âm thanh cổ phong & Nút mở Drawer Mobile/Tablet */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled ? 'Tắt âm thanh nền' : 'Bật âm thanh nền thư giãn'
              }
              title={
                soundEnabled ? 'Tắt âm thanh nền' : 'Bật âm thanh nền thư giãn'
              }
              className={`relative touch-target inline-flex items-center justify-center rounded-full bg-surface/70 text-moon antique-hover-lift cursor-pointer ${
                soundEnabled
                  ? 'shadow-[0_0_16px_-2px_rgba(111,211,193,0.48)]'
                  : ''
              }`}
            >
              {/* Vòng tròn nét mực trích từ net-muc.webp làm viền nền nút loa */}
              <span
                aria-hidden="true"
                className={`pointer-events-none ink-circle-ring absolute -inset-0.5 transition-opacity duration-300 ${
                  soundEnabled ? 'bg-jade opacity-95' : 'bg-jade/65 opacity-55'
                }`}
              />
              {soundEnabled ? (
                <Volume2
                  className="relative z-10 w-5 h-5 text-jade animate-sound-pulse"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX
                  className="relative z-10 w-5 h-5 text-text-muted"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-realm-drawer"
              aria-label="Mở ngăn điều hướng di động"
              className="touch-target inline-flex lg:hidden items-center justify-center rounded border border-jade/40 bg-surface text-moon cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        motionReduced={motionReduced}
        onToggleMotion={toggleMotion}
        navItems={EASTERN_HEADER_NAV}
      />
    </>
  );
}
