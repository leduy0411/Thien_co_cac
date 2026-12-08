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
import { usePathname, useRouter } from 'next/navigation';
import type { RealmTheme } from '@/lib/theme-tokens';
import { playAntiqueChime } from '@/lib/sound';
import { CompassRoseSvg, FretCornerSvg } from '@/components/ornaments/AntiqueOrnaments';

export const LAST_REALM_STORAGE_KEY = 'tcc_last_realm';
export const LAST_REALM_EVENT = 'tcc-last-realm-change';

function persistLastRealm(realm: RealmTheme): void {
  try {
    window.localStorage.setItem(LAST_REALM_STORAGE_KEY, realm);
    window.dispatchEvent(new Event(LAST_REALM_EVENT));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

interface TransitionState {
  active: boolean;
  targetRealm: RealmTheme;
  phase: 'closing' | 'opening';
  reducedMotion: boolean;
}

interface RealmShellContextValue {
  activeRealm: RealmTheme;
  isPortalHome: boolean;
  soundEnabled: boolean;
  toggleSound: () => void;
  navigateToRealm: (targetRealm: RealmTheme, href: string) => void;
}

const RealmShellContext = createContext<RealmShellContextValue | null>(null);

export function deriveRealmFromPathname(pathname: string | null): RealmTheme {
  if (pathname?.startsWith('/phuong-tay')) {
    return 'west';
  }
  return 'east';
}

export function useRealmShell(): RealmShellContextValue {
  const ctx = useContext(RealmShellContext);
  if (!ctx) {
    throw new Error('useRealmShell phải được gọi bên trong RealmShellProvider.');
  }
  return ctx;
}

export function RealmShellProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const activeRealm = deriveRealmFromPathname(pathname);
  const isPortalHome = pathname === '/';

  // Mặc định âm thanh luôn tắt theo đặc tả mục 2 ("Âm thanh mặc định tắt, chỉ bật bằng nút loa")
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Đồng bộ data-theme lên <html> và tạm dừng animation khi tab ẩn (visibilitychange)
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = activeRealm;

    const handleVisibility = () => {
      root.dataset.pageHidden = document.visibilityState === 'hidden' ? 'true' : 'false';
    };

    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [activeRealm]);

  // Lưu phân khu khi người dùng vào trực tiếp URL /phuong-dong hoặc /phuong-tay
  useEffect(() => {
    if (pathname?.startsWith('/phuong-dong')) {
      persistLastRealm('east');
    } else if (pathname?.startsWith('/phuong-tay')) {
      persistLastRealm('west');
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playAntiqueChime(activeRealm);
      }
      return next;
    });
  }, [activeRealm]);

  const navigateToRealm = useCallback(
    (targetRealm: RealmTheme, href: string) => {
      persistLastRealm(targetRealm);

      if (soundEnabled) {
        playAntiqueChime(targetRealm);
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      clearTimers();

      const closeMs = prefersReduced ? 140 : 280;
      const openMs = prefersReduced ? 160 : 320;

      setTransition({
        active: true,
        targetRealm,
        phase: 'closing',
        reducedMotion: prefersReduced,
      });

      const t1 = window.setTimeout(() => {
        router.push(href);
        setTransition({
          active: true,
          targetRealm,
          phase: 'opening',
          reducedMotion: prefersReduced,
        });
      }, closeMs);

      const t2 = window.setTimeout(() => {
        setTransition(null);
      }, closeMs + openMs);

      timersRef.current.push(t1, t2);
    },
    [clearTimers, router, soundEnabled]
  );

  const contextValue = useMemo<RealmShellContextValue>(
    () => ({
      activeRealm,
      isPortalHome,
      soundEnabled,
      toggleSound,
      navigateToRealm,
    }),
    [activeRealm, isPortalHome, navigateToRealm, soundEnabled, toggleSound]
  );

  return (
    <RealmShellContext.Provider value={contextValue}>
      <div
        data-theme={activeRealm}
        className="min-h-dvh flex flex-col bg-bg text-surface-text antique-grain"
      >
        {children}
      </div>

      {/* Lớp màn chuyển cảnh cổ phong (chỉ dùng transform + opacity, cấm backdrop-filter) */}
      {transition?.active ? (
        <RealmTransitionOverlay
          targetRealm={transition.targetRealm}
          phase={transition.phase}
          reducedMotion={transition.reducedMotion}
        />
      ) : null}
    </RealmShellContext.Provider>
  );
}

function RealmTransitionOverlay({
  targetRealm,
  phase,
  reducedMotion,
}: {
  targetRealm: RealmTheme;
  phase: 'closing' | 'opening';
  reducedMotion: boolean;
}) {
  const isClosed = phase === 'closing';

  // Nếu prefers-reduced-motion: reduce -> chuyển thành fade đơn giản
  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        data-theme={targetRealm}
        className={`fixed inset-0 z-50 pointer-events-none bg-bg transition-opacity duration-150 ${
          isClosed ? 'opacity-95' : 'opacity-0'
        }`}
      />
    );
  }

  // Phương Đông: Hai cánh cổng sơn son thếp vàng trượt ngang bằng translateX
  if (targetRealm === 'east') {
    return (
      <div
        aria-hidden="true"
        data-theme="east"
        className="fixed inset-0 z-50 pointer-events-none flex overflow-hidden"
      >
        <div
          className={`relative w-1/2 h-full bg-bg border-r-2 border-metal flex items-center justify-end pr-6 transition-transform duration-300 ease-in-out ${
            isClosed ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <FretCornerSvg className="absolute top-5 left-5 w-8 h-8 text-metal opacity-70" />
          <div className="w-10 h-20 rounded-l-full border-2 border-r-0 border-metal bg-accent-primary/25 flex items-center justify-end pr-2">
            <span className="w-3 h-3 rounded-full bg-metal" />
          </div>
        </div>
        <div
          className={`relative w-1/2 h-full bg-bg border-l-2 border-metal flex items-center justify-start pl-6 transition-transform duration-300 ease-in-out ${
            isClosed ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <FretCornerSvg className="absolute top-5 right-5 w-8 h-8 text-metal opacity-70 scale-x-[-1]" />
          <div className="w-10 h-20 rounded-r-full border-2 border-l-0 border-metal bg-accent-primary/25 flex items-center justify-start pl-2">
            <span className="w-3 h-3 rounded-full bg-metal" />
          </div>
        </div>
      </div>
    );
  }

  // Phương Tây: Nắp hộp đồng & vòng Armillary mở/khép bằng transform scale/rotate + opacity
  return (
    <div
      aria-hidden="true"
      data-theme="west"
      className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-bg transition-opacity duration-300 ${
        isClosed ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative flex items-center justify-center transition-transform duration-300 ease-out ${
          isClosed ? 'scale-100 rotate-0' : 'scale-125 rotate-45'
        }`}
      >
        <div className="w-44 h-44 rounded-full border-2 border-metal flex items-center justify-center">
          <div className="w-32 h-32 rounded-full border border-accent-primary flex items-center justify-center">
            <CompassRoseSvg className="w-20 h-20" />
          </div>
        </div>
      </div>
    </div>
  );
}
