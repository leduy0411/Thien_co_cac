'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-[var(--z-header)] w-full border-b safe-top transition-colors duration-[var(--duration-base)] ${
          scrolled
            ? 'bg-bg/95 border-jade/25 shadow-[var(--shadow-sm)]'
            : 'bg-bg/80 border-jade/12'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-3">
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

          {/* Điều hướng trực tiếp 6 mục Huyền học: mục đang chọn có nét bút mực gạch dưới */}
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

          {/* Header mobile gọn: chỉ gồm Logo + Nút Menu */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-realm-drawer"
            aria-label="Mở ngăn điều hướng di động"
            className="touch-target inline-flex lg:hidden items-center justify-center rounded-lg border border-jade/35 bg-surface text-moon cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navItems={EASTERN_HEADER_NAV}
      />
    </>
  );
}
