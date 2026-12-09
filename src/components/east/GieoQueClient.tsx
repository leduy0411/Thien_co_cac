'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { BatQuaiLine } from '@/lib/engines/types';
import {
  castHexagram,
  castSingleLine,
  evaluateHexagramCode,
  type EvaluatedBatQuaiDetail,
} from '@/lib/engines/bat-quai-engine';
import {
  chonLoiGiai,
  selectChuHyReading,
  type ClassicalHexagramEntry,
} from '@/lib/engines/chu-hy-rule';
import type { HexagramToolSlice } from '@/lib/east-data';
import { parseHexagramSearchParams } from '@/lib/params';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
} from '@/components/east/EastScrollPrimitives';
import { HoangPhuTalisman } from '@/components/east/HoangPhuTalisman';
import { JadePlaqueCard } from '@/components/east/JadePlaqueCard';
import { LightPaperReadingBox } from '@/components/east/LightPaperReadingBox';
import { LacquerCorners } from '@/components/ornaments/AntiqueOrnaments';
import { PauseWhenOffscreen } from '@/components/motion/PauseWhenOffscreen';
import { useAudio } from '@/components/audio/AudioProvider';
import { ShareCard9x16Button } from '@/components/share/ShareCard9x16';
import { notifyReadingCompletedForInstallHint } from '@/components/shell/PwaInstallPrompt';

const HISTORY_STORAGE_KEY = 'tcc_gieo_que_history_v1';
const HISTORY_EVENT_NAME = 'tcc-gieo-que-history-change';

interface SavedHexagramHistoryItem {
  id: string;
  code: string;
  primaryNumber: number;
  primaryName: string;
  savedAtLabel: string;
}

let cachedRawHistory: string | null = null;
let cachedParsedHistory: readonly SavedHexagramHistoryItem[] = [];

function subscribeHistory(onChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener('storage', onChange);
  window.addEventListener(HISTORY_EVENT_NAME, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(HISTORY_EVENT_NAME, onChange);
  };
}

function getClientHistory(): readonly SavedHexagramHistoryItem[] {
  if (typeof window === 'undefined') {
    return cachedParsedHistory;
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedRawHistory) {
      return cachedParsedHistory;
    }
    cachedRawHistory = raw;
    if (!raw) {
      cachedParsedHistory = [];
      return cachedParsedHistory;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsedHistory = Array.isArray(parsed)
      ? (parsed.slice(0, 12) as SavedHexagramHistoryItem[])
      : [];
    return cachedParsedHistory;
  } catch {
    return cachedParsedHistory;
  }
}

const EMPTY_SERVER_HISTORY: readonly SavedHexagramHistoryItem[] = [];

function getServerHistory(): readonly SavedHexagramHistoryItem[] {
  return EMPTY_SERVER_HISTORY;
}

function writeHistoryList(next: readonly SavedHexagramHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 12)));
    window.dispatchEvent(new Event(HISTORY_EVENT_NAME));
  } catch {
    // Bỏ qua nếu trình duyệt khóa localStorage
  }
}

const LINE_NAMES = [
  'Hào Sơ (Hào 1)',
  'Hào Nhị (Hào 2)',
  'Hào Tam (Hào 3)',
  'Hào Tứ (Hào 4)',
  'Hào Ngũ (Hào 5)',
  'Hào Thượng (Hào 6)',
] as const;

function describeCoinValue(val: 6 | 7 | 8 | 9): string {
  switch (val) {
    case 6:
      return '6 · Lão Âm (Âm động ×)';
    case 7:
      return '7 · Thiếu Dương (Dương tĩnh —)';
    case 8:
      return '8 · Thiếu Âm (Âm tĩnh - -)';
    case 9:
      return '9 · Lão Dương (Dương động ○)';
  }
}

function formatMovingLinesLabel(code: string): string {
  const moving: number[] = [];
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    if (ch === '6' || ch === '9') {
      moving.push(i + 1);
    }
  }
  return moving.length > 0 ? `Hào động: ${moving.join(', ')}` : 'Quẻ tĩnh';
}

function formatHanClassicalDisplay(raw: string): string {
  return raw.replace(/[·・]/g, '，').replace(/无/g, '無');
}

function buildFallbackAdviceShiftNote(
  movingPositions: ReadonlyArray<number>,
  primaryName: string,
  changedName: string | null
): string {
  const count = movingPositions.length;
  if (count === 0 || !changedName) {
    return `Cả sáu hào đều tĩnh nên cục diện ${primaryName} khá vững định; bạn nên bám sát lời khuyên hành động của Quẻ Chủ.`;
  }
  if (count === 1) {
    return `Có 1 hào động tại Hào ${movingPositions[0]}: đây là điểm nút xoay chuyển từ ${primaryName} sang ${changedName}, nên giữ nền tảng Quẻ Chủ và chuẩn bị thích ứng theo Quẻ Biến.`;
  }
  if (count === 2) {
    return `Có 2 hào động (Hào ${movingPositions[0]} và Hào ${movingPositions[1]}): cục diện chịu hai lực đẩy cùng lúc, ưu tiên định hướng của hào trên và theo dõi xu thế chuyển sang ${changedName}.`;
  }
  if (count === 3) {
    return `Có 3 hào động (nửa quẻ biến chuyển): giai đoạn hiện tại ứng với ${primaryName}, nhưng trung và dài hạn sẽ chuyển mạnh sang tinh thần của ${changedName}.`;
  }
  if (count === 4 || count === 5) {
    return `Có ${count} hào động: phần lớn hoàn cảnh đã chuyển sang cục diện của Quẻ Biến ${changedName}; bạn nên ưu tiên áp dụng lời khuyên hành động của Quẻ Biến.`;
  }
  return `Cả 6 hào cùng động: tình thế đảo chiều trọn vẹn từ ${primaryName} sang ${changedName}, nên mạnh dạn chuyển hẳn phương thức hành sự theo Quẻ Biến.`;
}

/**
 * Đồng tiền cổ lỗ vuông lật 3D bằng CSS transform rotateX/Y (chuyển về fade khi reduced-motion).
/**
 * Lư hương đồng cổ với làn khói mảnh SVG uốn lượn nhẹ cho Bước 1 (Tĩnh tâm).
 */
function AntiqueIncenseCenserSvg() {
  return (
    <PauseWhenOffscreen className="inline-flex flex-col items-center select-none">
      <svg
        viewBox="0 0 80 76"
        fill="none"
        aria-hidden="true"
        className="w-16 h-16"
      >
        {/* 2 làn khói hương SVG nhẹ bay lên */}
        <path
          d="M36 36C34 29 41 25 38 18C36 13 40 8 42 5"
          stroke="#9fb0bf"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="animate-incense-smoke"
        />
        <path
          d="M44 36C46 28 40 24 43 17C45 12 42 8 39 4"
          stroke="#6fd3c1"
          strokeOpacity="0.45"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="animate-incense-smoke"
          style={{ animationDelay: '1.8s' }}
        />
        {/* 3 nén hương thanh mảnh */}
        <line x1="36" y1="35" x2="35" y2="44" stroke="#2e7d73" strokeWidth="1.1" />
        <line x1="40" y1="33" x2="40" y2="44" stroke="#2e7d73" strokeWidth="1.1" />
        <line x1="44" y1="35" x2="45" y2="44" stroke="#2e7d73" strokeWidth="1.1" />
        <circle cx="36" cy="34.5" r="1.2" fill="#f07167" />
        <circle cx="40" cy="32.5" r="1.2" fill="#f07167" />
        <circle cx="44" cy="34.5" r="1.2" fill="#f07167" />
        {/* Thân lư đồng cổ tai tròn & ba chân */}
        <path
          d="M20 46C16 46 16 53 21 54M60 46C64 46 64 53 59 54"
          stroke="#2e7d73"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M22 44H58L55 59C54 63 48 66 40 66C32 66 26 63 25 59L22 44Z"
          fill="#1a2638"
          stroke="#6fd3c1"
          strokeWidth="1.5"
        />
        <line x1="25" y1="50" x2="55" y2="50" stroke="#2e7d73" strokeOpacity="0.6" strokeWidth="1" />
        <path
          d="M29 65L27 72M40 66V73M51 65L53 72"
          stroke="#2e7d73"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </PauseWhenOffscreen>
  );
}

/**
 * Đồng tiền cổ lỗ vuông lật 3D bằng CSS transform rotateX/Y + nảy nhẹ trong 0.7s.
 * Quy ước: Mặt Ngửa = 3 (Dương, khắc 4 chữ cổ đối xứng) · Mặt Sấp = 2 (Âm, đôi vân mây cổ).
 */
function AntiqueCoin3D({
  face,
  flipCount,
  index,
}: {
  face: 2 | 3;
  flipCount: number;
  index: number;
}) {
  const isHeads = face === 3;
  // Luôn dừng chính xác ở mặt kết quả (chẵn vòng cho mặt Ngửa, lẻ nửa vòng + đảo mặt khi Sấp)
  const rotX = flipCount * 720 + (isHeads ? 0 : 180);
  const rotY = flipCount * 360 + (index - 1) * 14;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        key={`bounce-${flipCount}-${index}`}
        className={flipCount > 0 ? 'animate-coin-bounce' : undefined}
        style={flipCount > 0 ? { animationDelay: `${index * 45}ms` } : undefined}
      >
        <div
          className="coin-3d-flip w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-700 ease-out"
          style={{
            transform: `perspective(560px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          <svg
            viewBox="0 0 96 96"
            fill="none"
            role="img"
            aria-label={
              isHeads
                ? 'Đồng tiền mặt Ngửa — 3 điểm (Dương)'
                : 'Đồng tiền mặt Sấp — 2 điểm (Âm)'
            }
            className="w-full h-full"
          >
            {/* Vành đồng tròn ngoài */}
            <circle
              cx="48"
              cy="48"
              r="44"
              fill={isHeads ? '#1a2638' : '#121b2a'}
              stroke={isHeads ? '#6fd3c1' : '#2e7d73'}
              strokeWidth="3"
            />
            <circle
              cx="48"
              cy="48"
              r="38"
              stroke={isHeads ? '#6fd3c1' : '#2e7d73'}
              strokeOpacity="0.6"
              strokeWidth="1"
            />

            {/* Hai mặt vẽ phân biệt rõ ràng: Mặt Ngửa (3 Dương: 4 ấn chữ Hán) vs Mặt Sấp (2 Âm: đôi vân mây & trăng khuyết) */}
            {isHeads ? (
              <g fill="#e8eef2" className="font-han" fontSize="11.5" fontWeight="700" textAnchor="middle">
                <text x="48" y="25">乾</text>
                <text x="48" y="80">通</text>
                <text x="21" y="52">寶</text>
                <text x="75" y="52">隆</text>
              </g>
            ) : (
              <g stroke="#2e7d73" strokeWidth="1.7" strokeLinecap="round">
                <path d="M16 48C16 43 20 40 24 44C26 46 25 51 21 51C19 51 18 49.5 18 48" />
                <path d="M80 48C80 43 76 40 72 44C70 46 71 51 75 51C77 51 78 49.5 78 48" />
                <path d="M40 21C44 18 52 18 56 21" strokeOpacity="0.7" />
                <path d="M40 75C44 78 52 78 56 75" strokeOpacity="0.7" />
              </g>
            )}

            {/* Lỗ vuông chính giữa đặc trưng tiền cổ Đông Phương */}
            <rect
              x="36"
              y="36"
              width="24"
              height="24"
              fill="#0a0f1a"
              stroke={isHeads ? '#6fd3c1' : '#2e7d73'}
              strokeWidth="2.4"
            />
          </svg>
        </div>
      </div>
      <span
        className={`text-xs font-medium ${
          isHeads ? 'text-gold' : 'text-text-muted'
        }`}
      >
        {isHeads ? 'Ngửa · 3 (Dương)' : 'Sấp · 2 (Âm)'}
      </span>
    </div>
  );
}

export function GieoQueClient({
  hexagramSlices,
}: {
  hexagramSlices: Readonly<Record<number, HexagramToolSlice>>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { playCoinSfx, playRitualSfx, playTabOrPalaceSfx } = useAudio();

  const parsedUrl = useMemo(
    () => parseHexagramSearchParams(searchParams),
    [searchParams]
  );

  // Bước 1: Điều người dùng muốn hỏi (không bắt buộc, lưu cục bộ trong phiên)
  const [questionText, setQuestionText] = useState<string>('');
  const [submittedQuestion, setSubmittedQuestion] = useState<string>('');

  // Các hào đang gieo từng bước (khi chưa đủ 6 hào trên URL)
  const [stepLines, setStepLines] = useState<BatQuaiLine[]>([]);
  const [lastCoins, setLastCoins] = useState<[2 | 3, 2 | 3, 2 | 3]>([3, 2, 3]);
  const [flipCounter, setFlipCounter] = useState<number>(0);
  const [isTossing, setIsTossing] = useState<boolean>(false);
  const [ritualPulseCount, setRitualPulseCount] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const tossTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tossTimerRef.current !== null) {
        window.clearTimeout(tossTimerRef.current);
      }
    };
  }, []);
  const [classicalState, setClassicalState] = useState<{
    key: string;
    hexagrams: Record<number, ClassicalHexagramEntry>;
    error: boolean;
  } | null>(null);
  const [adviceTabState, setAdviceTabState] = useState<{
    key: string;
    tab: 'primary' | 'changed';
  } | null>(null);
  const [allLinesState, setAllLinesState] = useState<{
    key: string;
    open: boolean;
  } | null>(null);
  const [haoPanelState, setHaoPanelState] = useState<{
    key: string;
    selection: 'auto' | 1 | 2 | 3 | 4 | 5 | 6 | 'none';
  } | null>(null);
  const [mobileSheetState, setMobileSheetState] = useState<{
    key: string;
    open: boolean;
  } | null>(null);

  const historyList = useSyncExternalStore(
    subscribeHistory,
    getClientHistory,
    getServerHistory
  );

  const evaluatedResult: EvaluatedBatQuaiDetail | null = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return evaluateHexagramCode(parsedUrl.q);
    }
    return null;
  }, [parsedUrl]);

  const requestKey = useMemo(() => {
    if (!evaluatedResult) {
      return null;
    }
    if (
      evaluatedResult.changedNumber !== null &&
      evaluatedResult.changedNumber !== evaluatedResult.primaryNumber
    ) {
      return `${evaluatedResult.primaryNumber},${evaluatedResult.changedNumber}`;
    }
    return String(evaluatedResult.primaryNumber);
  }, [evaluatedResult]);

  useEffect(() => {
    if (!requestKey) {
      return;
    }
    const controller = new AbortController();
    fetch(`/api/kinh-dich?numbers=${encodeURIComponent(requestKey)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Không thể tải nguyên văn Chu Dịch');
        }
        return res.json() as Promise<{
          hexagrams?: Record<string, ClassicalHexagramEntry>;
        }>;
      })
      .then((payload) => {
        const mapped: Record<number, ClassicalHexagramEntry> = {};
        if (payload.hexagrams) {
          for (const [key, entry] of Object.entries(payload.hexagrams)) {
            const num = Number(key);
            if (Number.isInteger(num) && entry) {
              mapped[num] = entry;
            }
          }
        }
        setClassicalState({
          key: requestKey,
          hexagrams: mapped,
          error: false,
        });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setClassicalState({
          key: requestKey,
          hexagrams: {},
          error: true,
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const recordToHistoryAndUrl = (detail: EvaluatedBatQuaiDetail) => {
    const slice = hexagramSlices[detail.primaryNumber];
    const now = new Date();
    const label = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} · ${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}/${now.getFullYear()}`;

    const current = getClientHistory();
    const entry: SavedHexagramHistoryItem = {
      id: `${detail.code}-${now.getTime()}`,
      code: detail.code,
      primaryNumber: detail.primaryNumber,
      primaryName: slice?.fullName ?? detail.primary.fullName,
      savedAtLabel: label,
    };

    const deduplicated = [
      entry,
      ...current.filter((item) => item.code !== detail.code),
    ].slice(0, 12);
    writeHistoryList(deduplicated);
    notifyReadingCompletedForInstallHint();

    router.replace(`/phuong-dong/gieo-que?q=${detail.code}`, { scroll: false });
  };

  const handleTossSingleLine = () => {
    if (isTossing) return;
    // Tính trước kết quả bằng logic hiện có; animation 0.7s chỉ minh họa đúng kết quả đó
    const currentLines = evaluatedResult ? [] : stepLines;
    const nextPos = (currentLines.length + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const line = castSingleLine(nextPos);
    const updated = [...currentLines, line];

    if (line.coins) {
      setLastCoins(line.coins);
    }
    setFlipCounter((c) => c + 1);
    setIsTossing(true);
    playCoinSfx();

    if (nextPos === 1) {
      setSubmittedQuestion(questionText.trim());
    }

    if (tossTimerRef.current !== null) {
      window.clearTimeout(tossTimerRef.current);
    }

    tossTimerRef.current = window.setTimeout(() => {
      setIsTossing(false);
      if (updated.length === 6) {
        const code = updated.map((l) => String(l.value)).join('');
        const detail = evaluateHexagramCode(
          code,
          updated.map((l) => l.coins)
        );
        setStepLines([]);
        setRitualPulseCount((n) => n + 1);
        playRitualSfx();
        recordToHistoryAndUrl(detail);
      } else {
        if (evaluatedResult) {
          router.replace('/phuong-dong/gieo-que', { scroll: false });
        }
        setStepLines(updated);
      }
    }, 700);
  };

  const handleQuickCastAll = () => {
    if (isTossing) return;
    // Tính trước toàn bộ 6 hào bằng logic hiện có rồi minh họa tung đồng xu 0.7s
    const detail = castHexagram();
    const topCoins = detail.lines[5].coins ?? [3, 3, 2];
    setLastCoins(topCoins);
    setFlipCounter((c) => c + 1);
    setIsTossing(true);
    setSubmittedQuestion(questionText.trim());
    playCoinSfx();

    if (tossTimerRef.current !== null) {
      window.clearTimeout(tossTimerRef.current);
    }

    tossTimerRef.current = window.setTimeout(() => {
      setIsTossing(false);
      setStepLines([]);
      setRitualPulseCount((n) => n + 1);
      playRitualSfx();
      recordToHistoryAndUrl(detail);
    }, 700);
  };

  const handleReset = () => {
    if (tossTimerRef.current !== null) {
      window.clearTimeout(tossTimerRef.current);
      tossTimerRef.current = null;
    }
    setIsTossing(false);
    setStepLines([]);
    setSubmittedQuestion('');
    router.replace('/phuong-dong/gieo-que', { scroll: false });
  };

  const handleCopyShareLink = async () => {
    if (!evaluatedResult || typeof window === 'undefined') {
      return;
    }
    const url = `${window.location.origin}/chia-se/gieo-que?q=${evaluatedResult.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu clipboard bị chặn
    }
  };

  const handleDeleteOneHistory = (id: string) => {
    const next = historyList.filter((item) => item.id !== id);
    writeHistoryList(next);
  };

  const handleClearAllHistory = () => {
    writeHistoryList([]);
  };

  const primarySlice = evaluatedResult
    ? hexagramSlices[evaluatedResult.primaryNumber]
    : null;
  const nuclearSlice = evaluatedResult
    ? hexagramSlices[evaluatedResult.nuclearNumber]
    : null;
  const changedSlice =
    evaluatedResult && evaluatedResult.changedNumber !== null
      ? hexagramSlices[evaluatedResult.changedNumber]
      : null;

  const isLoadingClassical = Boolean(
    requestKey && classicalState?.key !== requestKey
  );
  const classicalError = Boolean(
    requestKey && classicalState?.key === requestKey && classicalState.error
  );

  const primaryClassical =
    evaluatedResult && requestKey && classicalState?.key === requestKey
      ? classicalState.hexagrams[evaluatedResult.primaryNumber] ?? null
      : null;
  const changedClassical =
    evaluatedResult &&
    evaluatedResult.changedNumber !== null &&
    requestKey &&
    classicalState?.key === requestKey
      ? classicalState.hexagrams[evaluatedResult.changedNumber] ?? null
      : null;

  const chuHyRecommendation = useMemo(() => {
    if (!evaluatedResult || !primaryClassical) {
      return null;
    }
    return chonLoiGiai({
      primary: primaryClassical,
      changed: changedClassical,
      movingPositions: evaluatedResult.movingPositions,
    });
  }, [evaluatedResult, primaryClassical, changedClassical]);

  const chuHyReading = useMemo(() => {
    if (chuHyRecommendation) {
      return chuHyRecommendation.selection;
    }
    if (!evaluatedResult || !primaryClassical) {
      return null;
    }
    return selectChuHyReading({
      primary: primaryClassical,
      changed: changedClassical,
      movingPositions: evaluatedResult.movingPositions,
    });
  }, [chuHyRecommendation, evaluatedResult, primaryClassical, changedClassical]);

  const recommendedLinePosition = chuHyRecommendation?.primaryLinePosition ?? null;
  const recommendedLineSource = chuHyRecommendation?.primarySource ?? 'que-chu';

  const effectiveHaoSelection: 'auto' | 1 | 2 | 3 | 4 | 5 | 6 | 'none' =
    requestKey && haoPanelState?.key === requestKey ? haoPanelState.selection : 'auto';

  const isHaoDrawerOpen = effectiveHaoSelection !== 'none';

  const activeHaoPosition: 1 | 2 | 3 | 4 | 5 | 6 | null =
    typeof effectiveHaoSelection === 'number'
      ? effectiveHaoSelection
      : effectiveHaoSelection === 'auto'
        ? recommendedLinePosition
        : null;

  const activeHaoSource: 'que-chu' | 'que-bien' =
    typeof effectiveHaoSelection === 'number'
      ? 'que-chu'
      : recommendedLineSource;

  const activeHaoSourceHex =
    activeHaoSource === 'que-bien' && changedClassical ? changedClassical : primaryClassical;

  const activeHaoEntry =
    activeHaoPosition && activeHaoSourceHex
      ? activeHaoSourceHex.hao.find((h) => h.vi_tri === activeHaoPosition) ?? null
      : null;

  const activeFallbackPrimaryQuote =
    effectiveHaoSelection === 'auto' && recommendedLinePosition === null
      ? chuHyReading?.quotes[0] ?? null
      : null;

  const isMobileSheetOpen = Boolean(
    requestKey && mobileSheetState?.key === requestKey && mobileSheetState.open
  );

  useEffect(() => {
    if (!isMobileSheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && requestKey) {
        setMobileSheetState({ key: requestKey, open: false });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileSheetOpen, requestKey]);

  const handleSelectBoardLine = (pos: 1 | 2 | 3 | 4 | 5 | 6) => {
    if (!requestKey) return;
    playTabOrPalaceSfx();
    setHaoPanelState({
      key: requestKey,
      selection: pos,
    });
    setMobileSheetState({
      key: requestKey,
      open: true,
    });
  };

  const preferChangedAdvice = Boolean(
    evaluatedResult &&
      changedSlice &&
      evaluatedResult.movingPositions.length >= 4
  );

  const activeAdviceTab: 'primary' | 'changed' =
    requestKey && adviceTabState?.key === requestKey
      ? adviceTabState.tab === 'changed' && !changedSlice
        ? 'primary'
        : adviceTabState.tab
      : preferChangedAdvice
        ? 'changed'
        : 'primary';

  const activeAdviceSlice =
    activeAdviceTab === 'changed' && changedSlice ? changedSlice : primarySlice;

  const isAllLinesOpen = Boolean(
    requestKey && allLinesState?.key === requestKey && allLinesState.open
  );

  const adviceShiftMessage = evaluatedResult && primarySlice
    ? chuHyReading?.adviceShiftNote ??
      buildFallbackAdviceShiftNote(
        evaluatedResult.movingPositions,
        primarySlice.fullName,
        changedSlice?.fullName ?? null
      )
    : '';

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-primary bg-accent-primary/15 px-4 py-3 text-sm text-surface-text"
        >
          <strong className="text-accent-text">Mã quẻ trên đường dẫn chưa hợp lệ: </strong>
          {parsedUrl.message} Bạn có thể tự tay gieo quẻ mới ngay bên dưới.
        </div>
      ) : null}

      {/* Bàn Gieo Ba Đồng Tiền Cổ — Nghi thức Khai Quẻ */}
      <div className="lacquer-frame relative rounded-xs p-5 sm:p-8 space-y-6">
        <LacquerCorners />
        {/* Bước 1: Tĩnh tâm & Lư hương cổ */}
        <div className="flex flex-col items-center text-center space-y-2">
          <AntiqueIncenseCenserSvg />
          <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
            Tĩnh Tâm Khởi Quẻ · Ngửa = 3 (Dương) · Sấp = 2 (Âm)
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            Nghi Thức Gieo Ba Đồng Tiền Cổ
          </h2>
          <p className="text-sm sm:text-base text-text-muted max-w-xl leading-[1.7]">
            Hào 1 nằm dưới cùng, hào 6 ở trên cùng. Tổng 3 đồng xu bằng 6 (Lão Âm) hoặc 9 (Lão Dương)
            là hào động sinh ra Quẻ Biến.
          </p>
        </div>

        {/* Ô nhập "Điều bạn muốn hỏi" (không bắt buộc) */}
        <div className="max-w-xl mx-auto space-y-1.5">
          <label
            htmlFor="gieo-que-question"
            className="block text-xs uppercase tracking-wider text-gold-muted font-semibold"
          >
            Điều bạn muốn hỏi (không bắt buộc)
          </label>
          <input
            id="gieo-que-question"
            type="text"
            maxLength={160}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Ví dụ: Kế hoạch công việc sắp tới có thuận lợi không?"
            className="touch-target w-full rounded border border-gold-muted/50 bg-bg px-3.5 py-2.5 text-base text-text placeholder:text-text-muted/65 focus:border-gold focus:outline-none"
          />
          <p className="text-xs text-text-muted">
            Gợi ý tĩnh tâm: hãy hỏi một việc cụ thể, chỉ một việc trong mỗi lần gieo quẻ.
          </p>
        </div>

        {/* Bước 2: 3 đồng tiền 3D lật trong 0.7s */}
        <div className="flex items-center justify-center gap-5 sm:gap-10 py-2">
          <AntiqueCoin3D face={lastCoins[0]} flipCount={flipCounter} index={0} />
          <AntiqueCoin3D face={lastCoins[1]} flipCount={flipCounter} index={1} />
          <AntiqueCoin3D face={lastCoins[2]} flipCount={flipCounter} index={2} />
        </div>

        {/* Bước 3: Hào được vẽ trực tiếp bằng nét bút mực lên lá bùa Hoàng Phù từ Hào 1 lên Hào 6 */}
        {stepLines.length > 0 && !evaluatedResult ? (
          <div className="max-w-2xl mx-auto jade-tile p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center gap-6">
            <HoangPhuTalisman
              compact
              pulseKey={`step-${stepLines.length}`}
              lines={stepLines.map((l) => ({
                position: l.position,
                bit: l.polarity === 'duong' ? 1 : 0,
                isMoving: l.isMoving,
              }))}
            />
            <div className="w-full flex-1 space-y-2.5">
              <p className="text-xs uppercase tracking-[0.2em] text-jade font-semibold">
                Đang khắc hào lên Hoàng Phù ({stepLines.length}/6 hào)
              </p>
              <ul className="space-y-1.5 text-sm">
                {[...stepLines].reverse().map((line) => (
                  <li
                    key={line.position}
                    className={`animate-hex-ink flex items-center justify-between border-b border-jade/20 pb-1.5 ${
                      line.isMoving ? 'text-cinnabar-text font-medium' : 'text-moon'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-text-muted">
                      <span
                        className={`inline-block w-2 h-2 rounded-full ${
                          line.isMoving
                            ? 'bg-cinnabar animate-moving-pulse'
                            : 'bg-jade'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{LINE_NAMES[line.position - 1]}</span>
                    </span>
                    <span>{describeCoinValue(line.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        {/* Nút điều khiển gieo từng hào & gieo nhanh dạng Ngọc Bài (có kiếm quang .sword-sheen) */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isTossing}
            onClick={handleTossSingleLine}
            className="jade-plaque-btn sword-sheen touch-target inline-flex items-center justify-center gap-2 px-5 py-3 font-heading text-base sm:text-lg font-semibold cursor-pointer disabled:opacity-65"
          >
            <span>
              {isTossing
                ? 'Đang tung đồng tiền...'
                : evaluatedResult || stepLines.length === 0
                  ? 'Gieo Từng Hào (Bắt Đầu Hào 1)'
                  : `Gieo Tiếp ${LINE_NAMES[stepLines.length]}`}
            </span>
          </button>

          <button
            type="button"
            disabled={isTossing}
            onClick={handleQuickCastAll}
            className="jade-tile sword-sheen touch-target inline-flex items-center justify-center gap-2 px-5 py-3 text-jade font-heading text-base sm:text-lg font-semibold cursor-pointer disabled:opacity-65"
          >
            <Sparkles className="w-4 h-4 text-jade" aria-hidden="true" />
            <span>{isTossing ? 'Đang định quẻ...' : 'Gieo Nhanh 6 Hào'}</span>
          </button>

          {evaluatedResult || stepLines.length > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded border border-jade/35 bg-bg text-sm text-moon antique-hover-lift cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-jade" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* BẢNG KẾT QUẢ CUỘN TRỤC KHI ĐÃ ĐỦ 6 HÀO:
          - Khối trên: Ngọc bài (chỉ 2 dòng + Ấn gắn góc ngoài -4°) -> Thượng/Hạ quái + tóm tắt -> 2 nút cùng hàng
          - Khối dưới 2 cột (Desktop): Cột trái (2 lá phù + gợi ý trên + Thoán từ & 6 nút nhanh dưới) | Cột phải (Khung lời hào cố định khi cuộn / bottom sheet mobile) */}
      {evaluatedResult && primarySlice && nuclearSlice ? (() => {
        const renderHaoReadingBody = (onClose: () => void, isMobileSheet: boolean) => (
          <div
            key={`hao-drawer-${requestKey}-${String(effectiveHaoSelection)}`}
            className="animate-hao-drawer rounded-t-2xl lg:rounded-xl border border-jade/40 bg-surface p-4 sm:p-5 space-y-3.5 shadow-[0_12px_28px_-14px_rgba(5,8,15,0.85)]"
          >
            {isMobileSheet ? (
              <div
                aria-hidden="true"
                className="lg:hidden w-10 h-1 rounded-full bg-jade/45 mx-auto mb-1"
              />
            ) : null}

            <div className="relative flex items-start justify-between gap-2 border-b border-jade/25 pb-2.5 pr-14">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-jade font-semibold">
                    {activeHaoPosition !== null
                      ? activeHaoSource === 'que-bien' && changedSlice
                        ? `Quẻ Biến ${changedSlice.fullName} · Hào ${activeHaoPosition}`
                        : `Quẻ Chủ ${primarySlice.fullName} · Hào ${activeHaoPosition}`
                      : 'Lời Chính · Quy Tắc Chu Hy'}
                  </span>
                  {activeHaoPosition !== null &&
                  activeHaoPosition === recommendedLinePosition &&
                  activeHaoSource === recommendedLineSource ? (
                    <span className="text-[11px] px-1.5 py-0.5 rounded border border-jade/60 bg-bg text-jade font-semibold">
                      Hào nên đọc
                    </span>
                  ) : null}
                </div>
                <h3 className="font-heading text-lg sm:text-xl font-bold text-spirit-gold leading-snug">
                  {activeHaoEntry
                    ? `${LINE_NAMES[activeHaoPosition! - 1]} · ${activeHaoEntry.ten}`
                    : activeFallbackPrimaryQuote
                      ? activeFallbackPrimaryQuote.heading
                      : activeHaoPosition !== null
                        ? LINE_NAMES[activeHaoPosition - 1]
                        : `Quẻ ${primarySlice.fullName}`}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng khung lời hào"
                className="touch-target absolute top-0 right-0 inline-flex items-center justify-center rounded border border-jade/35 bg-bg p-1.5 text-text-muted hover:text-moon hover:border-jade cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isLoadingClassical ? (
              <p className="text-sm sm:text-base text-text-muted leading-[1.7]">
                Đang mở cổ văn lời hào cho quẻ {primarySlice.fullName}...
              </p>
            ) : activeHaoPosition !== null ? (
              activeHaoEntry &&
              activeHaoEntry.han.trim() &&
              activeHaoEntry.dich.trim() &&
              activeHaoEntry.giai_thich.trim() ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold block">
                      Hán văn
                    </span>
                    <p
                      lang="zh-Hant"
                      className="font-han text-lg sm:text-xl text-moon tracking-wide leading-relaxed mt-0.5"
                    >
                      {formatHanClassicalDisplay(activeHaoEntry.han)}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold block">
                      Phiên âm
                    </span>
                    <p className="text-sm italic text-text-muted mt-0.5">
                      {activeHaoEntry.phien_am}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-jade font-semibold block">
                      Dịch nghĩa
                    </span>
                    <p className="text-sm sm:text-base font-semibold text-moon leading-[1.65] mt-0.5">
                      {activeHaoEntry.dich}
                    </p>
                  </div>

                  <div className="border-t border-jade/20 pt-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-spirit-gold font-semibold block mb-1">
                      Giải thích
                    </span>
                    <p className="text-sm sm:text-base text-moon/95 leading-[1.7]">
                      {activeHaoEntry.giai_thich}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm sm:text-base text-text-muted leading-[1.7]">
                  Lời hào của quẻ này đang được cập nhật
                </p>
              )
            ) : activeFallbackPrimaryQuote ? (
              <div className="space-y-3">
                <p className="text-xs text-jade font-medium">
                  {activeFallbackPrimaryQuote.sourceLabel}
                </p>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold block">
                    Hán văn
                  </span>
                  <p
                    lang="zh-Hant"
                    className="font-han text-lg sm:text-xl text-moon tracking-wide leading-relaxed mt-0.5"
                  >
                    {formatHanClassicalDisplay(activeFallbackPrimaryQuote.text.han)}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-text-muted font-semibold block">
                    Phiên âm
                  </span>
                  <p className="text-sm italic text-text-muted mt-0.5">
                    {activeFallbackPrimaryQuote.text.phien_am}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-jade font-semibold block">
                    Dịch nghĩa
                  </span>
                  <p className="text-sm sm:text-base font-semibold text-moon leading-[1.65] mt-0.5">
                    {activeFallbackPrimaryQuote.text.dich}
                  </p>
                </div>
                <div className="border-t border-jade/20 pt-2.5">
                  <span className="text-[11px] uppercase tracking-wider text-spirit-gold font-semibold block mb-1">
                    Giải thích
                  </span>
                  <p className="text-sm sm:text-base text-moon/95 leading-[1.7]">
                    {activeFallbackPrimaryQuote.text.giai_thich}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm sm:text-base text-text-muted leading-[1.7]">
                Lời hào của quẻ này đang được cập nhật
              </p>
            )}

            {effectiveHaoSelection !== 'auto' && requestKey ? (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setHaoPanelState({ key: requestKey, selection: 'auto' })
                  }
                  className="text-xs text-jade hover:underline cursor-pointer"
                >
                  Quay về lời chính Chu Hy →
                </button>
              </div>
            ) : null}
          </div>
        );

        return (
          <>
          <AntiqueScrollCard>
            <div data-result-board className="scroll-mt-20 space-y-7">
              {/* KHỐI TRÊN: Ngọc bài tên quẻ (chỉ 2 dòng + Ấn gắn góc ngoài -4°) -> Thượng/Hạ quái + tóm tắt -> 2 nút cùng hàng */}
              <div className="relative border-b border-jade/25 pb-7 pt-4 text-center space-y-4">
                {/* Hai hình bát quái mờ ở bên phải làm nền tĩnh dịu (opacity <= 0.12) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.11]"
                >
                  <svg
                    key={`tianji-aura-${evaluatedResult.code}-${ritualPulseCount}`}
                    viewBox="0 0 240 240"
                    fill="none"
                    className="absolute -right-8 -top-10 w-56 h-56"
                  >
                    <circle cx="120" cy="120" r="102" stroke="#6fd3c1" strokeWidth="1.2" strokeDasharray="4 4" />
                    <circle cx="120" cy="120" r="78" stroke="#6fd3c1" strokeWidth="1" />
                    <polygon
                      points="120,24 188,52 216,120 188,188 120,216 52,188 24,120 52,52"
                      stroke="#6fd3c1"
                      strokeWidth="1.1"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 180 180"
                    fill="none"
                    className="hidden sm:block absolute right-24 -bottom-10 w-40 h-40"
                  >
                    <circle cx="90" cy="90" r="74" stroke="#6fd3c1" strokeWidth="1" strokeDasharray="3 5" />
                    <polygon
                      points="90,20 139,41 160,90 139,139 90,160 41,139 20,90 41,41"
                      stroke="#6fd3c1"
                      strokeWidth="1"
                    />
                  </svg>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-4">
                  <JadePlaqueCard
                    title={primarySlice.fullName}
                    hanText={formatHanClassicalDisplay(primarySlice.tenHan)}
                    subtitle={`Quẻ số ${evaluatedResult.primaryNumber} · ${formatMovingLinesLabel(evaluatedResult.code)}`}
                    cornerBadge={
                      <CinnabarSealStamp
                        key={`seal-${evaluatedResult.code}-${ritualPulseCount}`}
                        label="CHU DỊCH"
                        subLabel="QUẺ ẤN"
                      />
                    }
                  />

                  {/* Thượng quái · Hạ quái & câu tóm tắt đặt ngoài ngay dưới ngọc bài (>= 16px, tối đa 2 dòng) */}
                  <div className="space-y-1.5 max-w-2xl mx-auto px-1">
                    <p className="font-body text-sm sm:text-base font-medium text-jade">
                      Thượng quái: {primarySlice.upperTrigramLabel} · Hạ quái: {primarySlice.lowerTrigramLabel}
                    </p>
                    <p className="font-body text-base text-moon/95 leading-relaxed line-clamp-2">
                      {primarySlice.theme}
                    </p>
                  </div>

                  {/* Hai nút đặt cùng hàng ngay dưới tóm tắt; mobile rộng bằng nhau */}
                  <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2.5 w-full max-w-[360px] mx-auto pt-1">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="touch-target w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-gold-muted/60 bg-bg text-xs sm:text-sm text-text antique-hover-lift cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4 text-gold-muted shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {copied ? 'Đã chép liên kết quẻ' : 'Chia sẻ quẻ'}
                      </span>
                    </button>

                    <ShareCard9x16Button
                      realm="east"
                      badge={`QUẺ ${evaluatedResult.primaryNumber}`}
                      headline={primarySlice.fullName}
                      subtitle={primarySlice.theme}
                      buttonClassName="w-full"
                      highlights={[
                        { label: 'Thượng quái', value: primarySlice.upperTrigramLabel },
                        { label: 'Hạ quái', value: primarySlice.lowerTrigramLabel },
                        {
                          label: 'Quẻ Hỗ',
                          value: `Quẻ ${nuclearSlice.number} (${nuclearSlice.shortName})`,
                        },
                        {
                          label: 'Quẻ Biến',
                          value: changedSlice
                            ? `Quẻ ${changedSlice.number} (${changedSlice.fullName})`
                            : 'Quẻ Tĩnh',
                        },
                      ]}
                      sharePath={`/chia-se/gieo-que?q=${evaluatedResult.code}`}
                      fileName={`que-${evaluatedResult.primaryNumber}-${evaluatedResult.code}.png`}
                    />
                  </div>
                </div>
              </div>

              {/* KHỐI DƯỚI 2 CỘT (DESKTOP) / 1 CỘT (MOBILE):
                  Cột trái = 2 lá phù + gợi ý trên + khối Lời quẻ chính (Thoán từ) & 6 nút nhanh bên dưới
                  Cột phải = Khung lời hào cố định khi cuộn (tối đa 80vh, cuộn riêng bên trong) */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(340px,430px)] items-start gap-7">
                {/* CỘT TRÁI */}
                <div className="space-y-6">
                  {/* Dòng gợi ý đặt phía trên lá phù, cỡ >= 15px */}
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-[15px] sm:text-base text-text-muted text-center font-medium">
                      Bấm từng hào để mở lời hào tương ứng
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (!requestKey) return;
                        setHaoPanelState({ key: requestKey, selection: 'auto' });
                        setMobileSheetState({ key: requestKey, open: true });
                      }}
                      className="lg:hidden touch-target inline-flex items-center justify-center px-3.5 py-1.5 rounded border border-jade/50 bg-surface text-xs font-semibold text-jade"
                    >
                      {recommendedLinePosition !== null
                        ? `Mở lời Hào ${recommendedLinePosition} (Hào nên đọc)`
                        : 'Mở lời chính Chu Hy'}
                    </button>
                  </div>

                  {/* Quẻ Chủ + Mũi tên nét mực + Quẻ Biến (~65% bên phải trên desktop, phía dưới trên mobile) */}
                  <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-5 md:gap-4">
                    <HoangPhuTalisman
                      ignited
                      interactive
                      pulseKey={`${evaluatedResult.code}-${ritualPulseCount}`}
                      selectedPosition={activeHaoPosition}
                      recommendedPosition={recommendedLinePosition}
                      onSelectLine={handleSelectBoardLine}
                      lines={evaluatedResult.lines.map((l) => ({
                        position: l.position,
                        bit: l.polarity === 'duong' ? 1 : 0,
                        isMoving: l.isMoving,
                      }))}
                    />

                    {evaluatedResult.movingPositions.length > 0 &&
                    evaluatedResult.changed &&
                    changedSlice ? (
                      <>
                        {/* Mũi tên nét mực đậm & dài nối Quẻ Chủ -> Quẻ Biến */}
                        <div
                          aria-hidden="true"
                          className="flex flex-col items-center justify-center md:mt-[150px] text-jade shrink-0"
                        >
                          <svg
                            viewBox="0 0 64 26"
                            fill="none"
                            className="w-14 h-7 rotate-90 md:rotate-0"
                          >
                            <path
                              d="M3 13.5C18 11.4 39 12.2 57 13"
                              stroke="#6fd3c1"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <path
                              d="M47 6L59.5 13L47 20"
                              stroke="#6fd3c1"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>

                        {/* Lá phù Quẻ Biến (~65% lá chính) kèm tên đầy đủ & chấm --jade cho hào đã biến */}
                        <div className="flex flex-col items-center gap-2 shrink-0">
                          <HoangPhuTalisman
                            variant="changed"
                            pulseKey={`changed-${evaluatedResult.code}-${ritualPulseCount}`}
                            changedPositions={evaluatedResult.movingPositions}
                            lines={evaluatedResult.changed.bits.map((bit, idx) => ({
                              position: (idx + 1) as 1 | 2 | 3 | 4 | 5 | 6,
                              bit,
                              isMoving: false,
                            }))}
                          />
                          <p className="text-[15px] sm:text-base font-medium text-moon text-center max-w-[240px]">
                            Quẻ biến: {changedSlice.fullName}
                          </p>
                          <p className="text-xs text-text-muted inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="inline-block w-2 h-2 rounded-full bg-jade"
                            />
                            <span>Chấm ngọc đánh dấu hào đã biến</span>
                          </p>
                        </div>
                      </>
                    ) : null}
                  </div>

                  {/* Bổ sung khoảng dưới lá phù: Danh sách nhanh 6 hào + Lời Quẻ Chính (Thoán Từ) */}
                  <div className="rounded-xl border border-jade/25 bg-surface/80 p-4 sm:p-5 space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-wider text-jade font-semibold">
                        Chọn nhanh Sáu Hào
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {evaluatedResult.lines.map((line) => {
                          const isMoving = line.isMoving;
                          const isSelected = activeHaoPosition === line.position;
                          const isRec = recommendedLinePosition === line.position;
                          return (
                            <button
                              key={`quick-${line.position}`}
                              type="button"
                              onClick={() => handleSelectBoardLine(line.position)}
                              className={`touch-target rounded border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                                isSelected
                                  ? 'border-jade bg-jade/15 text-moon'
                                  : isMoving
                                    ? 'border-cinnabar/55 bg-bg text-cinnabar-text hover:border-jade'
                                    : 'border-jade/25 bg-bg text-text-muted hover:text-moon hover:border-jade/55'
                              }`}
                            >
                              <span>Hào {line.position}</span>
                              {isRec ? (
                                <span className="text-[10px] text-jade font-semibold leading-none">
                                  nên đọc
                                </span>
                              ) : isMoving ? (
                                <span className="text-[10px] text-cinnabar-text leading-none">
                                  {line.polarity === 'duong' ? 'động ○' : 'động ×'}
                                </span>
                              ) : (
                                <span className="text-[10px] text-text-muted/80 leading-none">
                                  {line.polarity === 'duong' ? 'dương' : 'âm'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {primaryClassical ? (
                      <div className="border-t border-jade/20 pt-3 space-y-1.5">
                        <p className="text-xs uppercase tracking-wider text-spirit-gold font-semibold">
                          Lời Quẻ Chính (Thoán Từ) · {primaryClassical.ten}
                        </p>
                        <p
                          lang="zh-Hant"
                          className="font-han text-base sm:text-lg text-moon tracking-wide"
                        >
                          {formatHanClassicalDisplay(primaryClassical.thoan_tu.han)}
                        </p>
                        <p className="text-sm text-moon/90 font-medium leading-relaxed">
                          {primaryClassical.thoan_tu.dich}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* CỘT PHẢI (DESKTOP): Cố định khi cuộn & tự cuộn bên trong (tối đa 80vh) */}
                <aside
                  aria-label="Khung lời hào Chu Dịch"
                  className="hidden lg:block w-full lg:sticky lg:top-20 lg:max-h-[80vh] lg:overflow-y-auto"
                >
                  {isHaoDrawerOpen ? (
                    renderHaoReadingBody(() => {
                      if (!requestKey) return;
                      setHaoPanelState({ key: requestKey, selection: 'none' });
                    }, false)
                  ) : (
                    <div className="rounded-xl border border-jade/30 bg-surface/85 p-5 text-center space-y-2.5">
                      <p className="text-sm text-text-muted">
                        Chọn bất kỳ hào nào từ Sơ đến Thượng trên lá phù để đọc lời hào.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (!requestKey) return;
                          setHaoPanelState({ key: requestKey, selection: 'auto' });
                        }}
                        className="touch-target inline-flex items-center justify-center px-3.5 py-2 rounded border border-jade/50 bg-bg text-xs font-semibold text-jade hover:border-jade cursor-pointer"
                      >
                        Mở lại lời chính Chu Hy
                      </button>
                    </div>
                  )}
                </aside>
              </div>

            {submittedQuestion ? (
              <div className="rounded border border-jade/40 bg-bg px-4 py-3 text-sm sm:text-base text-text leading-[1.7]">
                <span className="text-xs uppercase tracking-wider text-jade font-semibold block mb-0.5">
                  Tâm niệm khi khởi quẻ
                </span>
                “{submittedQuestion}”
              </div>
            ) : null}

            {/* KHỐI 1: LỜI QUẺ CHÍNH TRÊN NỀN GIẤY SÁNG (giay-sang.webp + mep-giay.webp + khung góc net-muc.webp, chữ mực tối #1C1B22, YÊN TĨNH) */}
            <LightPaperReadingBox
              inkCornerFrame
              ariaLabelledBy="chu-hy-classical-heading"
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#18564f]/25 pb-3">
                  <div className="space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#18564f] font-bold">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ngọc Giản Chu Dịch · Quy Tắc Chu Hy</span>
                    </p>
                    <h3
                      id="chu-hy-classical-heading"
                      className="font-heading text-xl sm:text-2xl font-bold text-[#1c1b22]"
                    >
                      {chuHyReading
                        ? chuHyReading.ruleTitle
                        : `Trích Lục Cổ Văn Quẻ ${primarySlice.fullName}`}
                    </h3>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded border border-[#18564f]/35 bg-[#faf3e3]/85 text-[#18564f] font-semibold">
                    {evaluatedResult.movingPositions.length === 0
                      ? 'Quẻ Tĩnh · 0 hào động'
                      : `${evaluatedResult.movingPositions.length} hào động`}
                  </span>
                </div>

                {isLoadingClassical ? (
                  <p className="text-base text-[#3f3a34] py-2 leading-[1.7]">
                    Đang mở cổ văn cho quẻ {primarySlice.fullName}...
                  </p>
                ) : classicalError || !chuHyReading || !primaryClassical ? (
                  <p className="text-base text-[#3f3a34] py-2 leading-[1.7]">
                    Tạm thời chưa tải được trích lục chữ Hán của quẻ này. Bạn vẫn có thể xem đầy đủ
                    lời khuyên hành động và mở trang chi tiết quẻ bên dưới.
                  </p>
                ) : (
                  <div className="space-y-5">
                    <p className="text-base text-[#3f3a34] leading-[1.7]">
                      {chuHyReading.ruleExplanation}
                    </p>

                    {/* Các lời trích trọng tâm theo Chu Hy (4 tầng: Hán văn -> Phiên âm -> Dịch -> Giải thích lớn nhất) */}
                    <div className="space-y-4">
                      {chuHyReading.quotes.map((quote, idx) => {
                        const isPrimaryQuote = quote.role === 'chinh';
                        return (
                          <article
                            key={`${quote.heading}-${idx}`}
                            className={`rounded border border-l-[3px] p-4 sm:p-6 space-y-3 ${
                              isPrimaryQuote
                                ? 'border-[#18564f]/35 border-l-[#18564f] bg-[#faf3e3]/85'
                                : 'border-[#3f3a34]/25 border-l-[#6b5a3e] bg-[#faf3e3]/70'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-heading text-xl font-bold text-[#1c1b22]">
                                {quote.heading}
                              </h4>
                              <span
                                className={`text-xs px-2.5 py-0.5 rounded border font-semibold ${
                                  isPrimaryQuote
                                    ? 'border-[#9e1f18]/50 bg-[#9e1f18]/10 text-[#9e1f18]'
                                    : 'border-[#3f3a34]/30 bg-[#f1e5cb]/80 text-[#3f3a34]'
                                }`}
                              >
                                {isPrimaryQuote
                                  ? 'Trọng tâm (Chính)'
                                  : 'Tham chiếu (Phụ)'}
                              </span>
                            </div>

                            <p className="text-xs text-[#3f3a34] font-medium">{quote.sourceLabel}</p>

                            {/* Tầng 1: Hán văn */}
                            <div className="pt-1">
                              <span className="text-[11px] uppercase tracking-wider text-[#3f3a34] font-semibold block">
                                Hán văn
                              </span>
                              <p
                                lang="zh-Hant"
                                className="font-han text-xl sm:text-2xl text-[#1c1b22] font-semibold tracking-wide leading-relaxed mt-0.5"
                              >
                                {formatHanClassicalDisplay(quote.text.han)}
                              </p>
                            </div>

                            {/* Tầng 2: Phiên âm */}
                            <div>
                              <span className="text-[11px] uppercase tracking-wider text-[#3f3a34] font-semibold block">
                                Phiên âm
                              </span>
                              <p className="text-sm sm:text-base italic text-[#3f3a34] mt-0.5">
                                {quote.text.phien_am}
                              </p>
                            </div>

                            {/* Tầng 3: Dịch nghĩa */}
                            <div>
                              <span className="text-[11px] uppercase tracking-wider text-[#18564f] font-bold block">
                                Dịch nghĩa
                              </span>
                              <p className="text-base font-semibold text-[#1c1b22] leading-[1.7] mt-0.5">
                                {quote.text.dich}
                              </p>
                            </div>

                            {/* Tầng 4: Giải thích — cỡ chữ lớn nhất, dễ đọc nhất */}
                            <div className="border-t border-[#18564f]/20 pt-3">
                              <span className="text-[11px] uppercase tracking-wider text-[#9e1f18] font-bold block mb-1">
                                Giải thích
                              </span>
                              <p className="text-base sm:text-lg text-[#1c1b22] leading-[1.75]">
                                {quote.text.giai_thich}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Lời Đại Tượng */}
                    <div className="rounded border border-[#18564f]/30 border-l-[3px] border-l-[#18564f] bg-[#faf3e3]/80 p-4 sm:p-5 space-y-2.5">
                      <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                        Lời Đại Tượng · Quẻ {primaryClassical.ten}{' '}
                        <span lang="zh-Hant" className="font-han text-[#1c1b22]">
                          ({formatHanClassicalDisplay(primaryClassical.ten_han)})
                        </span>
                      </p>
                      <p
                        lang="zh-Hant"
                        className="font-han text-lg sm:text-xl text-[#1c1b22] font-semibold tracking-wide"
                      >
                        {formatHanClassicalDisplay(primaryClassical.dai_tuong.han)}
                      </p>
                      <p className="text-sm italic text-[#3f3a34]">
                        Phiên âm: {primaryClassical.dai_tuong.phien_am}
                      </p>
                      <p className="text-base font-semibold text-[#1c1b22] leading-[1.7]">
                        Dịch nghĩa: {primaryClassical.dai_tuong.dich}
                      </p>
                      <p className="text-base sm:text-lg text-[#1c1b22] leading-[1.75] border-t border-[#18564f]/20 pt-2">
                        {primaryClassical.dai_tuong.giai_thich}
                      </p>
                    </div>

                    {/* Nút mở rộng toàn bộ 6 Lời Hào gốc của Quẻ Chủ */}
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (!requestKey) return;
                          setAllLinesState({
                            key: requestKey,
                            open: !isAllLinesOpen,
                          });
                        }}
                        aria-expanded={isAllLinesOpen}
                        className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded border border-[#18564f]/45 bg-[#faf3e3]/90 text-xs sm:text-sm font-semibold text-[#1c1b22] hover:bg-[#faf3e3] cursor-pointer"
                      >
                        {isAllLinesOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#18564f]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#18564f]" aria-hidden="true" />
                        )}
                        <span>
                          {isAllLinesOpen
                            ? `Thu gọn trọn bộ 6 Lời Hào gốc của Quẻ ${primarySlice.shortName}`
                            : `Xem trọn bộ 6 Lời Hào gốc của Quẻ ${primarySlice.shortName}`}
                        </span>
                      </button>

                      {isAllLinesOpen ? (
                        <div className="grid grid-cols-1 gap-3 pt-1">
                          {primaryClassical.hao.map((haoItem) => {
                            const isMovingPos = evaluatedResult.movingPositions.includes(
                              haoItem.vi_tri
                            );
                            return (
                              <div
                                key={haoItem.vi_tri}
                                className={`rounded border p-3.5 space-y-1.5 ${
                                  isMovingPos
                                    ? 'border-[#9e1f18]/55 bg-[#9e1f18]/8'
                                    : 'border-[#3f3a34]/25 bg-[#faf3e3]/75'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-heading text-base font-bold text-[#1c1b22]">
                                    Hào {haoItem.vi_tri} · {haoItem.ten}
                                  </span>
                                  {isMovingPos ? (
                                    <span className="text-[11px] px-2 py-0.5 rounded border border-[#9e1f18]/60 bg-[#9e1f18]/10 text-[#9e1f18] font-semibold">
                                      Hào đang động
                                    </span>
                                  ) : null}
                                </div>
                                <p
                                  lang="zh-Hant"
                                  className="font-han text-base sm:text-lg text-[#1c1b22] font-semibold"
                                >
                                  {formatHanClassicalDisplay(haoItem.han)}
                                </p>
                                <p className="text-sm italic text-[#3f3a34]">
                                  {haoItem.phien_am}
                                </p>
                                <p className="text-base font-semibold text-[#1c1b22] leading-[1.7]">
                                  {haoItem.dich}
                                </p>
                                <p className="text-base text-[#1c1b22]/90 leading-[1.7]">
                                  {haoItem.giai_thich}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            </LightPaperReadingBox>

            {/* KHỐI 2: DỊCH QUẺ ĐỜI THƯỜNG & LỜI KHUYÊN HÀNH ĐỘNG TRÊN NỀN GIẤY SÁNG */}
            {activeAdviceSlice ? (
              <LightPaperReadingBox ariaLabelledBy="practical-advice-heading">
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#18564f]/25 pb-3">
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-widest text-[#18564f] font-bold">
                        Ứng Dụng Thực Tế Trong Đời Sống
                      </p>
                      <h3
                        id="practical-advice-heading"
                        className="font-heading text-xl sm:text-2xl font-bold text-[#1c1b22]"
                      >
                        Dịch Quẻ &amp; Lời Khuyên Hành Động ({activeAdviceSlice.fullName})
                      </h3>
                    </div>

                    {changedSlice ? (
                      <div
                        role="tablist"
                        aria-label="Chọn góc nhìn lời khuyên hành động"
                        className="inline-flex rounded border border-[#18564f]/35 bg-[#faf3e3]/85 p-0.5 self-start sm:self-auto"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeAdviceTab === 'primary'}
                          onClick={() => {
                            if (!requestKey) return;
                            playTabOrPalaceSfx();
                            setAdviceTabState({ key: requestKey, tab: 'primary' });
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                            activeAdviceTab === 'primary'
                              ? 'bg-[#18564f] text-[#faf3e3]'
                              : 'text-[#3f3a34] hover:text-[#1c1b22]'
                          }`}
                        >
                          Quẻ Chủ · {primarySlice.shortName}
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeAdviceTab === 'changed'}
                          onClick={() => {
                            if (!requestKey) return;
                            playTabOrPalaceSfx();
                            setAdviceTabState({ key: requestKey, tab: 'changed' });
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                            activeAdviceTab === 'changed'
                              ? 'bg-[#18564f] text-[#faf3e3]'
                              : 'text-[#3f3a34] hover:text-[#1c1b22]'
                          }`}
                        >
                          Quẻ Biến · {changedSlice.shortName}
                          {preferChangedAdvice ? ' (Ưu tiên)' : ''}
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {/* Nhận định tác động của Hào Động & Quẻ Biến */}
                  <div className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 px-4 py-3 text-sm text-[#1c1b22] leading-relaxed">
                    <strong className="text-[#18564f]">Nhịp biến hóa hào động: </strong>
                    {adviceShiftMessage}
                  </div>

                  {/* Giải nghĩa đời thường */}
                  <p className="text-base text-[#1c1b22] leading-[1.7]">
                    {activeAdviceSlice.giaiNghiaDoiThuong}
                  </p>

                  {/* 2 Cột: Điều Nên Làm & Điều Không Nên Làm */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded border border-[#18564f]/40 bg-[#faf3e3]/85 p-4 space-y-2.5">
                      <h4 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#18564f]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Điều Nên Làm</span>
                      </h4>
                      <ul className="space-y-2 text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.nenLam.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#18564f] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded border border-[#9e1f18]/45 bg-[#9e1f18]/8 p-4 space-y-2.5">
                      <h4 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#9e1f18]">
                        <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Điều Không Nên Làm</span>
                      </h4>
                      <ul className="space-y-2 text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.khongNenLam.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#9e1f18] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Luận giải 4 khía cạnh đời sống */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded border border-[#3f3a34]/20 bg-[#faf3e3]/80 p-3.5 space-y-1">
                      <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                        Công Việc &amp; Sự Nghiệp
                      </p>
                      <p className="text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.khiaCanh.congViec}
                      </p>
                    </div>
                    <div className="rounded border border-[#3f3a34]/20 bg-[#faf3e3]/80 p-3.5 space-y-1">
                      <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                        Tài Chính &amp; Quản Trị
                      </p>
                      <p className="text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.khiaCanh.taiChinh}
                      </p>
                    </div>
                    <div className="rounded border border-[#3f3a34]/20 bg-[#faf3e3]/80 p-3.5 space-y-1">
                      <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                        Tình Cảm &amp; Giao Hảo
                      </p>
                      <p className="text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.khiaCanh.tinhCam}
                      </p>
                    </div>
                    <div className="rounded border border-[#3f3a34]/20 bg-[#faf3e3]/80 p-3.5 space-y-1">
                      <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                        Sức Khỏe &amp; Tâm Thế
                      </p>
                      <p className="text-base text-[#1c1b22] leading-[1.7]">
                        {activeAdviceSlice.khiaCanh.sucKhoe}
                      </p>
                    </div>
                  </div>
                </div>
              </LightPaperReadingBox>
            ) : null}

            {/* Chi tiết 6 hào */}
            <div className="rounded border border-metal/35 bg-bg p-4 space-y-2">
              <p className="text-xs uppercase tracking-wider text-metal font-medium">
                Chi Tiết Sáu Hào (Từ Thượng Hào Xuống Sơ Hào)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                {[...evaluatedResult.lines].reverse().map((line) => (
                  <div
                    key={line.position}
                    className="flex items-center justify-between px-3 py-1.5 rounded border border-metal/20"
                  >
                    <span className="text-text-muted">
                      {LINE_NAMES[line.position - 1]}
                    </span>
                    <span
                      className={
                        line.isMoving
                          ? 'text-accent-text font-semibold'
                          : 'text-surface-text'
                      }
                    >
                      {describeCoinValue(line.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ba cột Ngọc Bài: Quẻ Chủ - Quẻ Hỗ - Quẻ Biến */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quẻ Chủ */}
              <article className="jade-tile p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-jade font-medium">
                    1. Quẻ Chủ (Hiện Tại)
                  </p>
                  <h3 className="font-heading text-xl font-bold text-moon">
                    Quẻ {primarySlice.number} · {primarySlice.fullName}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {primarySlice.summary}
                  </p>
                </div>
                <Link
                  href={`/phuong-dong/que/${primarySlice.slug}`}
                  className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-jade hover:underline"
                >
                  Đọc chi tiết quẻ {primarySlice.shortName} →
                </Link>
              </article>

              {/* Quẻ Hỗ */}
              <article className="jade-tile p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-jade font-medium">
                    2. Quẻ Hỗ (Diễn Biến Ẩn · Hào 2–5)
                  </p>
                  <h3 className="font-heading text-xl font-bold text-moon">
                    Quẻ {nuclearSlice.number} · {nuclearSlice.fullName}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {nuclearSlice.summary}
                  </p>
                </div>
                <Link
                  href={`/phuong-dong/que/${nuclearSlice.slug}`}
                  className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-jade hover:underline"
                >
                  Đọc chi tiết quẻ {nuclearSlice.shortName} →
                </Link>
              </article>

              {/* Quẻ Biến */}
              <article className="jade-tile p-4 flex flex-col justify-between gap-3">
                {changedSlice && evaluatedResult.changed ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-wider text-accent-text font-medium">
                        3. Quẻ Biến (Xu Hướng · Hào Động{' '}
                        {evaluatedResult.movingPositions.join(', ')})
                      </p>
                      <h3 className="font-heading text-xl font-bold text-surface-text">
                        Quẻ {changedSlice.number} · {changedSlice.fullName}
                      </h3>
                      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                        {changedSlice.summary}
                      </p>
                    </div>
                    <Link
                      href={`/phuong-dong/que/${changedSlice.slug}`}
                      className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-metal hover:underline"
                    >
                      Đọc chi tiết quẻ {changedSlice.shortName} →
                    </Link>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-metal font-medium">
                      3. Quẻ Biến
                    </p>
                    <h3 className="font-heading text-xl font-bold text-surface-text">
                      Quẻ Tĩnh (Không Hào Động)
                    </h3>
                    <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                      Cả sáu hào đều là Thiếu Dương (7) hoặc Thiếu Âm (8), khí cục ổn định nên luận
                      trọng tâm vào lời Quẻ Chủ và cấu trúc Quẻ Hỗ.
                    </p>
                  </div>
                )}
              </article>
            </div>

            <p className="text-xs text-text-muted text-right">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </AntiqueScrollCard>

          {/* BOTTOM SHEET TRÊN MOBILE (< lg): Đặt ngoài ScrollUnrollCard (tránh ancestor transform khóa fixed) */}
          {isMobileSheetOpen ? (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Khung lời hào Chu Dịch"
              className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#05080f]/80"
              onClick={() => {
                if (requestKey) setMobileSheetState({ key: requestKey, open: false });
              }}
            >
              <div
                className="w-full max-h-[82vh] overflow-y-auto safe-bottom"
                onClick={(e) => e.stopPropagation()}
              >
                {renderHaoReadingBody(() => {
                  if (requestKey) setMobileSheetState({ key: requestKey, open: false });
                }, true)}
              </div>
            </div>
          ) : null}
          </>
        );
      })() : null}

      {/* Lịch sử riêng tư trên thiết bị */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Lịch Sử Quẻ Đã Gieo Gần Đây
            </h3>
            <p className="text-xs text-text-muted">
              Chỉ lưu riêng tư trên thiết bị này, không gửi lên máy chủ.
            </p>
          </div>

          {historyList.length > 0 ? (
            <button
              type="button"
              onClick={handleClearAllHistory}
              className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/45 bg-bg text-xs text-accent-text cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa tất cả</span>
            </button>
          ) : null}
        </div>

        {historyList.length === 0 ? (
          <p className="text-xs text-text-muted">
            Chưa có quẻ nào được lưu trên thiết bị này.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {historyList.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded border border-metal/30 bg-bg px-3 py-2"
              >
                <Link
                  href={`/phuong-dong/gieo-que?q=${item.code}`}
                  className="touch-target flex flex-col justify-center min-w-0"
                >
                  <span className="font-heading text-sm font-semibold text-surface-text truncate">
                    Quẻ {item.primaryNumber} · {item.primaryName}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {formatMovingLinesLabel(item.code)} · {item.savedAtLabel}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleDeleteOneHistory(item.id)}
                  aria-label={`Xóa quẻ ${item.primaryName} khỏi lịch sử`}
                  className="touch-target inline-flex items-center justify-center px-2 text-text-muted hover:text-accent-text cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
