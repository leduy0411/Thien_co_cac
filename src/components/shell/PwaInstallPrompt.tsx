'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Download, Share, X } from 'lucide-react';

const DISMISS_STORAGE_KEY = 'tcc_install_hint_dismissed_v1';
const COMPLETED_STORAGE_KEY = 'tcc_reading_completed_v1';
export const READING_COMPLETED_EVENT = 'tcc:reading-completed';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/**
 * Đánh dấu người dùng vừa lập xong một lá số hoặc một quẻ để có thể gợi ý thêm vào màn hình chính.
 */
export function notifyReadingCompletedForInstallHint(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(COMPLETED_STORAGE_KEY, '1');
  } catch {
    // Bỏ qua nếu bộ nhớ phiên bị chặn
  }
  try {
    window.dispatchEvent(new Event(READING_COMPLETED_EVENT));
  } catch {
    // Bỏ qua nếu môi trường không hỗ trợ CustomEvent
  }
}

function readSafeStorage(storage: 'local' | 'session', key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const store = storage === 'local' ? window.localStorage : window.sessionStorage;
    return store.getItem(key);
  } catch {
    return null;
  }
}

function writeSafeLocalStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Bỏ qua khi trình duyệt chặn ghi
  }
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const mediaMatch =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone =
      'standalone' in window.navigator &&
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    return mediaMatch || iosStandalone;
  } catch {
    return false;
  }
}

function detectIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const ua = window.navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    return isIos && isSafari;
  } catch {
    return false;
  }
}

/**
 * Gợi ý thêm ứng dụng lên Màn hình chính:
 * - Chỉ hiện sau khi người dùng đã lập xong một lá số hoặc một quẻ.
 * - Không hiện khi đang mở ở chế độ ứng dụng độc lập hoặc khi người dùng đã đóng.
 * - Hỗ trợ nút "Cài đặt ứng dụng" trên Android Chrome và hướng dẫn ngắn cho iPhone Safari.
 */
export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [hasCompletedReading, setHasCompletedReading] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [standalone, setStandalone] = useState(true);

  useEffect(() => {
    const initRaf = window.requestAnimationFrame(() => {
      setStandalone(isRunningStandalone());
      setDismissed(readSafeStorage('local', DISMISS_STORAGE_KEY) === '1');
      setHasCompletedReading(
        readSafeStorage('session', COMPLETED_STORAGE_KEY) === '1'
      );
      setIsIosSafari(detectIosSafari());
    });

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onReadingCompleted = () => {
      setHasCompletedReading(true);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
      writeSafeLocalStorage(DISMISS_STORAGE_KEY, '1');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener(READING_COMPLETED_EVENT, onReadingCompleted);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.cancelAnimationFrame(initRaf);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener(READING_COMPLETED_EVENT, onReadingCompleted);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (standalone || dismissed || !hasCompletedReading) {
    return null;
  }

  if (!deferredPrompt && !isIosSafari) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    writeSafeLocalStorage(DISMISS_STORAGE_KEY, '1');
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDismissed(true);
        writeSafeLocalStorage(DISMISS_STORAGE_KEY, '1');
      }
      setDeferredPrompt(null);
    } catch {
      handleDismiss();
    }
  };

  return (
    <aside
      aria-label="Gợi ý thêm vào Màn hình chính"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md rounded-xl border border-jade/45 bg-surface px-4 py-3 shadow-[0_14px_34px_-10px_rgba(5,8,15,0.9)] safe-bottom"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Image
            src="/images/logo-ngang.webp"
            alt=""
            width={40}
            height={40}
            loading="eager"
            className="w-10 h-10 rounded-[10px] border border-jade/40 shrink-0 object-cover"
          />
          <div className="space-y-1 min-w-0">
            <p className="font-heading text-base font-bold text-moon leading-snug">
              Lưu Thiên Cơ Các về máy
            </p>
            {deferredPrompt ? (
              <p className="text-xs text-text-muted leading-relaxed">
                Mở nhanh trang tra cứu Tử Vi, Bát Tự và Gieo Quẻ ngay từ Màn hình chính.
              </p>
            ) : (
              <p className="text-xs text-text-muted leading-relaxed inline-flex flex-wrap items-center gap-1">
                <Share className="w-3.5 h-3.5 text-jade shrink-0" aria-hidden="true" />
                <span>Bấm Chia sẻ, rồi Thêm vào Màn hình chính</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Đóng gợi ý thêm vào Màn hình chính"
          className="touch-target inline-flex items-center justify-center rounded border border-jade/25 bg-bg p-1.5 text-text-muted hover:text-moon hover:border-jade/55 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {deferredPrompt ? (
        <div className="mt-2.5 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            className="touch-target px-3 py-1.5 rounded border border-jade/25 bg-bg text-xs text-text-muted hover:text-moon cursor-pointer"
          >
            Để sau
          </button>
          <button
            type="button"
            onClick={handleInstallClick}
            className="touch-target inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-jade/60 bg-surface-raised text-xs font-semibold text-jade hover:border-jade cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cài đặt ứng dụng</span>
          </button>
        </div>
      ) : null}
    </aside>
  );
}
