'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ambientEngine } from '@/lib/audio/ambient-engine';
import {
  playCoinToss,
  playGuzhengPluck,
  playRitualChimeAndSeal,
  primeSfxEngine,
} from '@/lib/audio/ancient-sfx';

const AUDIO_MUTED_STORAGE_KEY = 'tcc_audio_muted_v1';
export const ENTRY_SESSION_STORAGE_KEY = 'tcc_entered_session_v1';

function readMutedPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUDIO_MUTED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMutedPreference(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (muted) {
      window.localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(AUDIO_MUTED_STORAGE_KEY);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn lưu trữ cục bộ
  }
}

function hasEnteredThisSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(ENTRY_SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export interface AudioContextValue {
  soundEnabled: boolean;
  isMuted: boolean;
  startOnEntry: () => void;
  setAudioMuted: (muted: boolean) => void;
  toggleSound: () => void;
  playTabOrPalaceSfx: () => void;
  playCoinSfx: () => void;
  playRitualSfx: () => void;
}

const AudioStateContext = createContext<AudioContextValue | null>(null);

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioStateContext);
  if (!ctx) {
    return {
      soundEnabled: false,
      isMuted: false,
      startOnEntry: () => {},
      setAudioMuted: () => {},
      toggleSound: () => {},
      playTabOrPalaceSfx: () => {},
      playCoinSfx: () => {},
      playRitualSfx: () => {},
    };
  }
  return ctx;
}

/**
 * Đặt tại root layout để nhạc nền .m4a phát liên tục khi chuyển trang:
 * - Bắt đầu phát sau thao tác "Bước vào" (hoặc chạm đầu tiên trong phiên đã bước vào).
 * - Nếu người dùng chọn Tắt ở chân trang: lưu lựa chọn (try/catch) và không phát cả nhạc nền lẫn SFX.
 * - Tab ẩn: fade về 0 rồi pause; quay lại tab: fade lên lại.
 * - Tự hạ nhẹ 30% nhạc nền (ducking) mỗi khi có âm thanh tương tác.
 */
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const enabledRef = useRef(false);
  const mutedRef = useRef(false);

  useEffect(() => {
    const storedMuted = readMutedPreference();
    mutedRef.current = storedMuted;
    const raf = window.requestAnimationFrame(() => {
      setIsMuted(storedMuted);
    });

    const unsubscribe = ambientEngine.subscribeStatus((isRunning) => {
      enabledRef.current = isRunning;
      setSoundEnabled(isRunning);
    });

    const handleVisibilityChange = () => {
      if (!enabledRef.current) return;
      if (document.hidden) {
        ambientEngine.pauseForHiddenTab();
      } else {
        ambientEngine.resumeFromVisibleTab();
      }
    };

    // Nếu người dùng đã "Bước vào" trước đó trong cùng phiên (ví dụ tải lại trang) và chưa tắt tiếng:
    // tự khôi phục nhạc êm ái ngay ở lần chạm/phím đầu tiên mà không hiện lại màn chào.
    const handleFirstGestureResume = () => {
      if (mutedRef.current || enabledRef.current) return;
      if (!hasEnteredThisSession()) return;
      primeSfxEngine();
      ambientEngine.start();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pointerdown', handleFirstGestureResume, { passive: true });
    window.addEventListener('keydown', handleFirstGestureResume);

    return () => {
      window.cancelAnimationFrame(raf);
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointerdown', handleFirstGestureResume);
      window.removeEventListener('keydown', handleFirstGestureResume);
      if (enabledRef.current) {
        ambientEngine.stop();
      }
    };
  }, []);

  const startOnEntry = useCallback(() => {
    if (mutedRef.current) return;
    primeSfxEngine();
    if (!ambientEngine.isRunning()) {
      const started = ambientEngine.start();
      enabledRef.current = started;
      setSoundEnabled(started);
    }
  }, []);

  const setAudioMuted = useCallback((muted: boolean) => {
    mutedRef.current = muted;
    setIsMuted(muted);
    writeMutedPreference(muted);

    if (muted) {
      enabledRef.current = false;
      setSoundEnabled(false);
      ambientEngine.stop();
    } else {
      primeSfxEngine();
      const started = ambientEngine.start();
      enabledRef.current = started;
      setSoundEnabled(started);
    }
  }, []);

  const toggleSound = useCallback(() => {
    setAudioMuted(!mutedRef.current && enabledRef.current);
  }, [setAudioMuted]);

  const playTabOrPalaceSfx = useCallback(() => {
    if (mutedRef.current || !enabledRef.current) return;
    ambientEngine.duckForSfx(360);
    playGuzhengPluck();
  }, []);

  const playCoinSfx = useCallback(() => {
    if (mutedRef.current || !enabledRef.current) return;
    ambientEngine.duckForSfx(480);
    playCoinToss();
  }, []);

  const playRitualSfx = useCallback(() => {
    if (mutedRef.current || !enabledRef.current) return;
    ambientEngine.duckForSfx(620);
    playRitualChimeAndSeal();
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      soundEnabled,
      isMuted,
      startOnEntry,
      setAudioMuted,
      toggleSound,
      playTabOrPalaceSfx,
      playCoinSfx,
      playRitualSfx,
    }),
    [
      soundEnabled,
      isMuted,
      startOnEntry,
      setAudioMuted,
      toggleSound,
      playTabOrPalaceSfx,
      playCoinSfx,
      playRitualSfx,
    ]
  );

  return (
    <AudioStateContext.Provider value={value}>
      {children}
    </AudioStateContext.Provider>
  );
}
