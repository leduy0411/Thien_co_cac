'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAudio } from '@/components/audio/AudioProvider';

export type MotionPreference = 'auto' | 'on' | 'off';

const MOTION_STORAGE_KEY = 'tcc_motion_pref';

interface RealmShellContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  motionReduced: boolean;
  toggleMotion: () => void;
}

const RealmShellContext = createContext<RealmShellContextValue | null>(null);

export function useRealmShell(): RealmShellContextValue {
  const ctx = useContext(RealmShellContext);
  if (!ctx) {
    throw new Error('useRealmShell phải được gọi bên trong RealmShellProvider.');
  }
  return ctx;
}

function readStoredMotionPref(): MotionPreference {
  try {
    const raw = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (raw === 'on' || raw === 'off' || raw === 'auto') {
      return raw;
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn vùng lưu trữ cục bộ
  }
  return 'auto';
}

export function RealmShellProvider({ children }: { children: React.ReactNode }) {
  const { soundEnabled, toggleSound } = useAudio();
  const [motionPref, setMotionPref] = useState<MotionPreference>('auto');
  const [osReduced, setOsReduced] = useState<boolean>(false);

  // Đọc lựa chọn người dùng (nếu có) và theo dõi tùy chọn giảm chuyển động của hệ điều hành
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = 'east';
    root.dataset.pageHidden = document.hidden ? 'true' : 'false';

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stored = readStoredMotionPref();

    const raf = window.requestAnimationFrame(() => {
      setMotionPref(stored);
      setOsReduced(mq.matches);
    });

    const handleMqChange = (e: MediaQueryListEvent) => {
      setOsReduced(e.matches);
    };

    const handleVisibility = () => {
      const hidden = document.visibilityState === 'hidden' || document.hidden;
      root.dataset.pageHidden = hidden ? 'true' : 'false';
      if (process.env.NODE_ENV === 'development') {
        console.debug(
          `[Thiên Cơ Các Motion] tab: ${hidden ? 'paused (hidden)' : 'running (visible)'}`
        );
      }
    };

    mq.addEventListener('change', handleMqChange);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener('change', handleMqChange);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const motionReduced =
    motionPref === 'off' ? true : motionPref === 'on' ? false : osReduced;

  // Đồng bộ thuộc tính data-motion lên thẻ <html> để CSS & Parallax phản hồi tức thì
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = motionPref;
    root.dataset.motionEffective = motionReduced ? 'reduced' : 'full';
  }, [motionPref, motionReduced]);

  const toggleMotion = useCallback(() => {
    const nextPref: MotionPreference = motionReduced ? 'on' : 'off';
    setMotionPref(nextPref);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, nextPref);
    } catch {
      // Bỏ qua nếu không lưu được tùy chọn
    }
  }, [motionReduced]);

  const contextValue = useMemo<RealmShellContextValue>(
    () => ({
      soundEnabled,
      toggleSound,
      motionReduced,
      toggleMotion,
    }),
    [soundEnabled, toggleSound, motionReduced, toggleMotion]
  );

  return (
    <RealmShellContext.Provider value={contextValue}>
      <div
        data-theme="east"
        className="relative z-[1] min-h-dvh flex flex-col bg-transparent text-moon antique-grain"
      >
        {children}
      </div>
    </RealmShellContext.Provider>
  );
}
