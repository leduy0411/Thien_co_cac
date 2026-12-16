'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ENTRY_SESSION_STORAGE_KEY,
  useAudio,
} from '@/components/audio/AudioProvider';

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|googlebot|bingbot|yandex|baiduspider|duckduckbot|facebookexternalhit|twitterbot|lighthouse|headlesschrome/i;

function readSessionEntered(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(ENTRY_SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionEntered(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ENTRY_SESSION_STORAGE_KEY, '1');
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
}

function isLikelyCrawler(): boolean {
  if (typeof navigator === 'undefined') return true;
  try {
    const ua = navigator.userAgent || '';
    // Cho phép kiểm tra màn chào khi truyền ?show-gate=1 lúc phát triển/kiểm thử nội bộ
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('show-gate') === '1'
    ) {
      return false;
    }
    return BOT_UA_PATTERN.test(ua);
  } catch {
    return false;
  }
}

/**
 * Màn chào "Bước vào" (Phương án A cho nhạc nền luôn phát):
 * - KHÔNG render trong HTML SSR & bỏ qua trình thu thập dữ liệu (SEO) hay khi tắt JS.
 * - Chỉ hiện 1 lần mỗi phiên (sessionStorage, try/catch), kể cả khi vào thẳng trang con.
 * - Bấm "Bước vào" hoặc nhấn Enter: bắt đầu nhạc nền (fade lên 0.35 trong 2.5s),
 *   sau đó màn chào mờ dần 600ms rồi biến mất (hoặc vào ngay nếu bật prefers-reduced-motion).
 */
export function EntryGateOverlay() {
  const { startOnEntry } = useAudio();
  const [phase, setPhase] = useState<'hidden' | 'open' | 'fading'>('hidden');
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const forceShow =
      new URLSearchParams(window.location.search).get('show-gate') === '1';
    if (!forceShow && (isLikelyCrawler() || readSessionEntered())) {
      return;
    }

    const raf = window.requestAnimationFrame(() => {
      setPhase('open');
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleEnter = useCallback(() => {
    if (phase !== 'open') return;

    writeSessionEntered();
    startOnEntry();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('hidden');
      return;
    }

    setPhase('fading');
    fadeTimerRef.current = window.setTimeout(() => {
      setPhase('hidden');
    }, 600);
  }, [phase, startOnEntry]);

  useEffect(() => {
    if (phase !== 'open') return;

    buttonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleEnter, phase]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  if (phase === 'hidden') {
    return null;
  }

  const isFading = phase === 'fading';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-gate-title"
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-bg overflow-hidden transition-opacity duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Nền trời trăng mờ nhẹ (dùng lại ảnh hero-mobile.webp chỉ 65.8KB, không tải ảnh lớn) */}
      <img
        src="/images/hero-mobile.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-top opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(18, 27, 42, 0.35) 0%, rgba(10, 15, 26, 0.88) 68%, rgba(5, 8, 15, 0.96) 100%)',
        }}
      />

      {/* Tâm điểm chào mừng: Logo chữ 天 · Thiên Cơ Các · Nút "Bước vào" */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 py-8 max-w-md w-full space-y-6">
        <div
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-jade/45 bg-bg-deep"
          style={{
            boxShadow: '0 0 28px -6px rgba(111, 211, 193, 0.32)',
          }}
        >
          <img
            src="/images/logo-ngang.webp"
            alt="Biểu tượng Thiên Cơ Các"
            width={96}
            height={96}
            className="w-full h-full object-cover block"
          />
        </div>

        <div className="space-y-2">
          <p className="tcc-eyebrow">Vân Hải Tiên Sơn · Mệnh Lý Thư Các</p>
          <h2
            id="entry-gate-title"
            className="font-heading text-4xl sm:text-5xl font-bold tracking-[0.06em] text-moon"
          >
            Thiên Cơ Các
          </h2>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            Tĩnh tâm bước qua tầng mây, soi tinh bàn và nghe khúc nhạc cổ phong.
          </p>
        </div>

        <button
          ref={buttonRef}
          type="button"
          onClick={handleEnter}
          className="jade-plaque-btn sword-sheen touch-target px-10 py-3.5 border-jade/80 font-heading text-lg font-bold tracking-[0.08em] text-moon cursor-pointer"
        >
          Bước vào
        </button>

        <p className="text-xs text-text-muted/80">
          Nhấn Enter hoặc bấm nút để mở không gian cùng nhạc nền thư giãn
        </p>
      </div>
    </div>
  );
}
