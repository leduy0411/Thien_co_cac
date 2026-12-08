'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Menu, Volume2, VolumeX } from 'lucide-react';
import { useRealmShell } from '@/components/shell/RealmShellProvider';
import { MobileDrawer, type NavItem } from '@/components/shell/MobileDrawer';
import { CompassRoseSvg, LanternSvg } from '@/components/ornaments/AntiqueOrnaments';

const PORTAL_NAV: readonly NavItem[] = [
  { label: 'Cổng Chọn', href: '/' },
  { label: 'Phương Đông', href: '/phuong-dong' },
  { label: 'Phương Tây', href: '/phuong-tay' },
  { label: 'Giới thiệu', href: '/gioi-thieu' },
];

const EAST_NAV: readonly NavItem[] = [
  { label: 'Cổng Chọn', href: '/' },
  { label: 'Sảnh Phương Đông', href: '/phuong-dong' },
  { label: 'Tử Vi', href: '/phuong-dong/tu-vi' },
  { label: 'Bát Tự', href: '/phuong-dong/bat-tu' },
  { label: 'Gieo Quẻ', href: '/phuong-dong/gieo-que' },
  { label: 'Lịch Vạn Niên', href: '/phuong-dong/lich-van-nien' },
];

const WEST_NAV: readonly NavItem[] = [
  { label: 'Cổng Chọn', href: '/' },
  { label: 'Sảnh Phương Tây', href: '/phuong-tay' },
  { label: 'Bản Đồ Sao', href: '/phuong-tay/ban-do-sao' },
  { label: 'Hợp Đôi', href: '/phuong-tay/hop-doi' },
  { label: 'Lịch Thiên Văn', href: '/phuong-tay/lich-thien-van' },
];

export function RealmHeader() {
  const { activeRealm, isPortalHome, soundEnabled, toggleSound, navigateToRealm } =
    useRealmShell();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = isPortalHome
    ? PORTAL_NAV
    : activeRealm === 'east'
      ? EAST_NAV
      : WEST_NAV;

  const handleSwitchRealm = () => {
    if (isPortalHome) {
      navigateToRealm('west', '/phuong-tay');
      return;
    }
    const nextRealm = activeRealm === 'east' ? 'west' : 'east';
    const nextHref = nextRealm === 'east' ? '/phuong-dong' : '/phuong-tay';
    navigateToRealm(nextRealm, nextHref);
  };

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-bg border-b border-metal/45 safe-top">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Thương hiệu & Đèn lồng cổ phong đung đưa */}
          <div className="flex items-center gap-3 min-w-0">
            <LanternSvg className="w-6 h-10 text-metal animate-lantern shrink-0" />
            <Link
              href="/"
              className="touch-target inline-flex flex-col justify-center focus-visible:rounded"
            >
              <span className="font-heading text-xl sm:text-2xl font-bold tracking-wide text-surface-text leading-none">
                Thiên Cơ Các
              </span>
              <span className="text-[11px] text-metal tracking-widest uppercase font-ritual mt-0.5">
                {isPortalHome
                  ? 'ORIENT · OCCIDENT'
                  : activeRealm === 'east'
                    ? 'ĐÔNG PHƯƠNG HUYỀN HỌC'
                    : 'OCCIDENTAL ASTROLOGIA'}
              </span>
            </Link>
          </div>

          {/* Điều hướng Desktop */}
          <nav
            aria-label="Điều hướng phân khu"
            className="hidden md:flex items-center gap-1 lg:gap-2"
          >
            {navItems.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                className="touch-target inline-flex items-center px-3 py-1.5 rounded text-sm font-medium text-surface-text antique-hover-lift border border-transparent hover:border-metal/40"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Cụm công tắc Đông ⇄ Tây, Âm thanh & Nút mở Drawer Mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSwitchRealm}
              aria-label={
                activeRealm === 'east'
                  ? 'Chuyển sang phân khu Phương Tây'
                  : 'Chuyển sang phân khu Phương Đông'
              }
              className="touch-target hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded border border-metal bg-accent-primary text-on-accent-primary text-xs sm:text-sm font-medium antique-hover-lift cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Đông ⇄ Tây</span>
              <CompassRoseSvg className="w-4 h-4 shrink-0 hidden lg:block" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled ? 'Tắt âm thanh cổ phong' : 'Bật âm thanh cổ phong'
              }
              title={soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Mặc định tắt'}
              className="touch-target inline-flex items-center justify-center rounded border border-metal/55 bg-bg-elevated text-surface-text antique-hover-lift cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-metal" aria-hidden="true" />
              ) : (
                <VolumeX className="w-5 h-5 text-text-muted" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-realm-drawer"
              aria-label="Mở ngăn điều hướng di động"
              className="touch-target inline-flex md:hidden items-center justify-center rounded border border-metal/60 bg-bg-elevated text-surface-text cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeRealm={activeRealm}
        isPortalHome={isPortalHome}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onSwitchRealm={handleSwitchRealm}
        navItems={navItems}
      />
    </>
  );
}
