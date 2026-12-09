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

export interface AudioContextValue {
  soundEnabled: boolean;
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
      toggleSound: () => {},
      playTabOrPalaceSfx: () => {},
      playCoinSfx: () => {},
      playRitualSfx: () => {},
    };
  }
  return ctx;
}

/**
 * Đặt tại src/app/layout.tsx để nhạc nền .m4a không bị ngắt khi chuyển trang.
 * - Mặc định TẮT khi tải trang; chỉ phát sau thao tác bấm nút loa của người dùng.
 * - Tự tạm dừng khi tab bị ẩn và tiếp tục khi quay lại tab.
 * - Nếu trình duyệt không phát được file .m4a: tự tắt nhạc êm và đồng bộ nút loa, không hiện lỗi kỹ thuật.
 */
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const enabledRef = useRef(false);

  useEffect(() => {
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

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (enabledRef.current) {
        ambientEngine.stop();
      }
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current;

    if (next) {
      primeSfxEngine();
      const started = ambientEngine.start();
      enabledRef.current = started;
      setSoundEnabled(started);
    } else {
      enabledRef.current = false;
      setSoundEnabled(false);
      ambientEngine.stop();
    }
  }, []);

  const playTabOrPalaceSfx = useCallback(() => {
    if (!enabledRef.current) return;
    playGuzhengPluck();
  }, []);

  const playCoinSfx = useCallback(() => {
    if (!enabledRef.current) return;
    playCoinToss();
  }, []);

  const playRitualSfx = useCallback(() => {
    if (!enabledRef.current) return;
    playRitualChimeAndSeal();
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      soundEnabled,
      toggleSound,
      playTabOrPalaceSfx,
      playCoinSfx,
      playRitualSfx,
    }),
    [soundEnabled, toggleSound, playTabOrPalaceSfx, playCoinSfx, playRitualSfx]
  );

  return (
    <AudioStateContext.Provider value={value}>
      {children}
    </AudioStateContext.Provider>
  );
}
