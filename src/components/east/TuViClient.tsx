'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid2x2,
  Layers,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BirthTime,
  CalendarType,
  ChartWarning,
  Gender,
  LateRatMode,
  TuViPalace,
  TuViStarPlacement,
} from '@/lib/engines/types';
import {
  computeTuViChart,
  detectTuViPatterns,
} from '@/lib/engines/tu-vi-engine';
import {
  inspectSelectedTuViPalace,
  interpretTuViChart,
} from '@/lib/engines/tu-vi-interpretation';
import { formatLunarDate } from '@/lib/engines/lunar-calendar';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  parseBirthSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';
import {
  BrightnessSealStamp,
  CinnabarSealStamp,
} from '@/components/east/EastScrollPrimitives';
import { DailyAdvisoryCard } from '@/components/east/DailyAdvisoryCard';
import { notifyReadingCompletedForInstallHint } from '@/components/shell/PwaInstallPrompt';
import { JadePlaqueCard } from '@/components/east/JadePlaqueCard';
import { LightPaperReadingBox } from '@/components/east/LightPaperReadingBox';
import { PauseWhenOffscreen } from '@/components/motion/PauseWhenOffscreen';
import { useAudio } from '@/components/audio/AudioProvider';
import { ShareCard9x16Button } from '@/components/share/ShareCard9x16';

const TUVI_HISTORY_KEY = 'tcc_tuvi_history_v1';
const TUVI_HISTORY_EVENT = 'tcc-tuvi-history-change';

interface SavedTuViProfile {
  id: string;
  label: string;
  query: string;
  cucName: string;
}

let cachedRaw: string | null = null;
let cachedList: readonly SavedTuViProfile[] = [];

function subscribeHistory(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener(TUVI_HISTORY_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(TUVI_HISTORY_EVENT, cb);
  };
}

function getClientHistory(): readonly SavedTuViProfile[] {
  if (typeof window === 'undefined') return cachedList;
  try {
    const raw = window.localStorage.getItem(TUVI_HISTORY_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = [];
      return cachedList;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedList = Array.isArray(parsed)
      ? (parsed.slice(0, 10) as SavedTuViProfile[])
      : [];
    return cachedList;
  } catch {
    return cachedList;
  }
}

const EMPTY_SERVER_HISTORY: readonly SavedTuViProfile[] = [];

function getServerHistory(): readonly SavedTuViProfile[] {
  return EMPTY_SERVER_HISTORY;
}

function saveHistoryList(items: readonly SavedTuViProfile[]): void {
  try {
    window.localStorage.setItem(TUVI_HISTORY_KEY, JSON.stringify(items.slice(0, 10)));
    window.dispatchEvent(new Event(TUVI_HISTORY_EVENT));
  } catch {
    // Bỏ qua nếu bị chặn
  }
}

/** Vị trí (row, col) trên lưới Thiên Bàn 4x4 cho 12 Địa Chi (0 = Tý .. 11 = Hợi) */
const CHI_GRID_POS: Record<number, { row: number; col: number }> = {
  5: { row: 0, col: 0 },  // Tỵ
  6: { row: 0, col: 1 },  // Ngọ
  7: { row: 0, col: 2 },  // Mùi
  8: { row: 0, col: 3 },  // Thân
  4: { row: 1, col: 0 },  // Thìn
  9: { row: 1, col: 3 },  // Dậu
  3: { row: 2, col: 0 },  // Mão
  10: { row: 2, col: 3 }, // Tuất
  2: { row: 3, col: 0 },  // Dần
  1: { row: 3, col: 1 },  // Sửu
  0: { row: 3, col: 2 },  // Tý
  11: { row: 3, col: 3 }, // Hợi
};

function gridCenterPoint(chiIndex: number): { x: number; y: number } {
  const pos = CHI_GRID_POS[chiIndex];
  return {
    x: pos.col * 200 + 100,
    y: pos.row * 150 + 75,
  };
}

/**
 * Tính đoạn tia Tứ Hóa chạy hoàn toàn ngoài vùng chữ:
 * - Bắt đầu tại mép viền ngoài ô Trung Cung 2×2 (rect [218..582, 166..434]).
 * - Dừng ngay tại mép viền trong của ô cung đích (không đâm vào tên sao).
 */
function computeCleanCorridorRay(chiIndex: number): {
  start: { x: number; y: number };
  end: { x: number; y: number };
} {
  const pos = CHI_GRID_POS[chiIndex];
  const xMin = pos.col * 200 + 3;
  const xMax = (pos.col + 1) * 200 - 3;
  const yMin = pos.row * 150 + 3;
  const yMax = (pos.row + 1) * 150 - 3;

  const targetCenter = {
    x: (xMin + xMax) / 2,
    y: (yMin + yMax) / 2,
  };

  const dx = targetCenter.x - 400;
  const dy = targetCenter.y - 300;

  // Điểm thoát khỏi mép ngoài ô Trung Cung 2×2 [218..582, 166..434]
  const txExit = dx !== 0 ? 182 / Math.abs(dx) : Number.POSITIVE_INFINITY;
  const tyExit = dy !== 0 ? 134 / Math.abs(dy) : Number.POSITIVE_INFINITY;
  const tStart = Math.min(txExit, tyExit);

  // Điểm chạm mép viền trong của ô cung đích [xMin..xMax, yMin..yMax]
  const tEnterX =
    dx !== 0
      ? Math.min((xMin - 400) / dx, (xMax - 400) / dx)
      : Number.NEGATIVE_INFINITY;
  const tEnterY =
    dy !== 0
      ? Math.min((yMin - 300) / dy, (yMax - 300) / dy)
      : Number.NEGATIVE_INFINITY;
  const tEnd = Math.max(tStart + 0.02, Math.max(tEnterX, tEnterY));

  return {
    start: {
      x: Number((400 + dx * tStart).toFixed(1)),
      y: Number((300 + dy * tStart).toFixed(1)),
    },
    end: {
      x: Number((400 + dx * tEnd).toFixed(1)),
      y: Number((300 + dy * tEnd).toFixed(1)),
    },
  };
}

type TuHoaKey = NonNullable<TuViStarPlacement['tuHoa']>;

const TU_HOA_ORDER: readonly TuHoaKey[] = ['loc', 'quyen', 'khoa', 'ky'];

const TU_HOA_BADGE: Record<
  TuHoaKey,
  { label: string; shortLabel: string; stroke: string; labelColor: string; toneClass: string }
> = {
  loc: {
    label: 'Hóa Lộc',
    shortLabel: 'Lộc',
    stroke: '#6fd3c1',
    labelColor: '#6fd3c1',
    toneClass: 'border-jade text-jade',
  },
  quyen: {
    label: 'Hóa Quyền',
    shortLabel: 'Quyền',
    stroke: '#6fd3c1',
    labelColor: '#e3c77a',
    toneClass: 'border-jade text-moon',
  },
  khoa: {
    label: 'Hóa Khoa',
    shortLabel: 'Khoa',
    stroke: '#6fd3c1',
    labelColor: '#e8eef2',
    toneClass: 'border-jade/70 text-moon',
  },
  ky: {
    label: 'Hóa Kỵ',
    shortLabel: 'Kỵ',
    stroke: '#6fd3c1',
    labelColor: '#f07167',
    toneClass: 'border-cinnabar text-cinnabar-text',
  },
};

const CENTER_BAGUA_GLYPHS = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'] as const;

const WARNING_LABELS: Record<ChartWarning, string> = {
  'unknown-birth-time':
    'Chưa rõ giờ sinh: lá số tạm an theo giờ Tý (00:00) để tham khảo cấu trúc.',
  'near-term-boundary': 'Ngày sinh gần điểm chuyển Tiết Khí.',
  'historic-timezone':
    'Giai đoạn 1959–1975 tại Việt Nam có lịch sử đổi múi giờ; vui lòng kiểm tra lại giờ sinh thực tế.',
  'rat-hour-ambiguous':
    'Giờ Dạ Tý (23:00–23:59): dùng công tắc Giờ Tý để so sánh cách tính giữ ngày cũ hoặc sang ngày hôm sau.',
};

const CHI_TWELVE_SLOTS = [
  { hour: 0, label: 'Tý (00:00–00:59)' },
  { hour: 2, label: 'Sửu (01:00–02:59)' },
  { hour: 4, label: 'Dần (03:00–04:59)' },
  { hour: 6, label: 'Mão (05:00–06:59)' },
  { hour: 8, label: 'Thìn (07:00–08:59)' },
  { hour: 10, label: 'Tỵ (09:00–10:59)' },
  { hour: 12, label: 'Ngọ (11:00–12:59)' },
  { hour: 14, label: 'Mùi (13:00–14:59)' },
  { hour: 16, label: 'Thân (15:00–16:59)' },
  { hour: 18, label: 'Dậu (17:00–18:59)' },
  { hour: 20, label: 'Tuất (19:00–20:59)' },
  { hour: 22, label: 'Hợi (21:00–22:59)' },
] as const;

export function TuViClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { playTabOrPalaceSfx, playRitualSfx } = useAudio();
  const [chartCompletionPulse, setChartCompletionPulse] = useState<number>(0);
  const parsedUrl = useMemo(
    () => parseBirthSearchParams(searchParams),
    [searchParams]
  );

  const initial = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return {
        dateStr: formatIsoSolarDate(parsedUrl.birthInput.date),
        calendar: parsedUrl.birthInput.calendar ?? 'solar',
        isLeapMonth: Boolean(parsedUrl.birthInput.isLeapMonth),
        unknownTime: parsedUrl.birthInput.time === null,
        hour: parsedUrl.birthInput.time?.hour ?? 10,
        minute: parsedUrl.birthInput.time?.minute ?? 0,
        gender: parsedUrl.birthInput.gender ?? 'nam',
      };
    }
    return {
      dateStr: '2000-02-05',
      calendar: 'solar' as CalendarType,
      isLeapMonth: false,
      unknownTime: false,
      hour: 10,
      minute: 0,
      gender: 'nam' as Gender,
    };
  }, [parsedUrl]);

  const [dateStr, setDateStr] = useState<string>(initial.dateStr);
  const [calendar, setCalendar] = useState<CalendarType>(initial.calendar);
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(initial.isLeapMonth);
  const [unknownTime, setUnknownTime] = useState<boolean>(initial.unknownTime);
  const [hour, setHour] = useState<number>(initial.hour);
  const [minute, setMinute] = useState<number>(initial.minute);
  const [gender, setGender] = useState<Gender>(initial.gender);
  const [lateRatMode, setLateRatMode] = useState<LateRatMode>('next-day-at-23');
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Chế độ hiển thị Mobile: thẻ từng cung (vuốt + Trước/Sau) hoặc Toàn bàn
  const [mobileFullBoard, setMobileFullBoard] = useState<boolean>(false);
  // Cung đang chọn để nối Tam Hợp / Xung Chiếu & Tia Tứ Hóa
  const [selectedChiOverride, setSelectedChiOverride] = useState<number | null>(
    null
  );
  // Mặc định ẨN toàn bộ tia Tứ Hóa; chỉ hiện duy nhất 1 tia khi hover hoặc click vào 1 trong 4 thẻ Tứ Hóa ở Trung Cung
  const [hoveredTuHoa, setHoveredTuHoa] = useState<TuHoaKey | null>(null);
  const [pinnedTuHoa, setPinnedTuHoa] = useState<TuHoaKey | null>(null);
  const activeTuHoaFilter: TuHoaKey | null = hoveredTuHoa ?? pinnedTuHoa;

  // Tab Bản Luận Giải Chuyên Sâu
  const [readingTab, setReadingTab] = useState<'overview' | 'four-palaces'>(
    'overview'
  );

  // Hỗ trợ vuốt ngang trên Mobile 375px
  const touchStartXRef = useRef<number | null>(null);

  // Popover sao/cung hỗ trợ bàn phím
  const [inspectedStar, setInspectedStar] = useState<{
    star: TuViStarPlacement;
    palaceName: string;
    chiName: string;
  } | null>(null);

  const history = useSyncExternalStore(
    subscribeHistory,
    getClientHistory,
    getServerHistory
  );

  const activeInput = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return {
        ...parsedUrl.birthInput,
        gender: parsedUrl.birthInput.gender ?? 'nam',
        lateRatMode,
      };
    }
    return {
      date: { year: 2000, month: 2, day: 5 },
      calendar: 'solar' as CalendarType,
      isLeapMonth: false,
      time: { hour: 10, minute: 0 },
      gender: 'nam' as Gender,
      tzOffsetMinutes: 420,
      lateRatMode,
    };
  }, [lateRatMode, parsedUrl]);

  const chart = useMemo(() => computeTuViChart(activeInput), [activeInput]);
  const patternMatches = useMemo(() => detectTuViPatterns(chart), [chart]);

  // Định vị 4 tia Tứ Hóa (Lộc, Quyền, Khoa, Kỵ) trên 12 cung
  const tuHoaRays = useMemo(() => {
    const found: Array<{
      key: TuHoaKey;
      chiIndex: number;
      palaceName: string;
      chiName: string;
      starName: string;
      start: { x: number; y: number };
      end: { x: number; y: number };
    }> = [];

    for (const key of TU_HOA_ORDER) {
      for (const palace of chart.palaces) {
        const star =
          palace.majorStars.find((s) => s.tuHoa === key) ??
          palace.minorStars.find((s) => s.tuHoa === key);
        if (star) {
          const { start, end } = computeCleanCorridorRay(palace.chiIndex);
          found.push({
            key,
            chiIndex: palace.chiIndex,
            palaceName: palace.palaceName,
            chiName: palace.chiName,
            starName: star.name,
            start,
            end,
          });
          break;
        }
      }
    }
    return found;
  }, [chart]);

  // Tổng hợp 14 Chính Tinh trên lá số hiện tại để đóng dấu độ sáng theo nhịp
  const majorStarPlacements = useMemo(() => {
    const items: Array<{
      star: TuViStarPlacement;
      palaceName: string;
      chiName: string;
      chiIndex: number;
    }> = [];
    for (const palace of chart.palaces) {
      for (const star of palace.majorStars) {
        items.push({
          star,
          palaceName: palace.palaceName,
          chiName: palace.chiName,
          chiIndex: palace.chiIndex,
        });
      }
    }
    return items;
  }, [chart]);

  const activeChi = selectedChiOverride ?? chart.menhChiIndex;
  const deepReading = useMemo(() => interpretTuViChart(chart), [chart]);
  const selectedPalaceDetail = useMemo(
    () => inspectSelectedTuViPalace(chart, activeChi),
    [activeChi, chart]
  );

  // Cung theo thứ tự 12 cung chức năng (Mệnh -> Huynh Đệ) phục vụ thẻ Mobile
  const orderedPalacesByRole = useMemo(() => {
    const out: TuViPalace[] = [];
    for (let offset = 0; offset < 12; offset += 1) {
      const chi = (chart.menhChiIndex + offset) % 12;
      out.push(chart.palaces[chi]);
    }
    return out;
  }, [chart]);

  const activeMobileRoleIndex = Math.max(
    0,
    orderedPalacesByRole.findIndex((p) => p.chiIndex === activeChi)
  );

  useEffect(() => {
    if (!inspectedStar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectedStar(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectedStar]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      setFormError('Vui lòng chọn đầy đủ ngày, tháng, năm sinh hợp lệ.');
      return;
    }

    const [year, month, day] = dateStr
      .split('-')
      .map((n) => Number.parseInt(n, 10));
    const time: BirthTime | null = unknownTime ? null : { hour, minute };

    try {
      const preview = computeTuViChart({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        time,
        gender,
        tzOffsetMinutes: 420,
        lateRatMode,
      });

      setFormError(null);
      setSelectedChiOverride(preview.menhChiIndex);
      setHoveredTuHoa(null);
      setPinnedTuHoa(null);
      setInspectedStar(null);

      const qs = serializeBirthSearchParams({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        time,
        gender,
        tzOffsetMinutes: 420,
      });

      const label = `${dateStr} · ${gender === 'nam' ? 'Nam' : 'Nữ'} · ${
        time
          ? `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`
          : 'Không rõ giờ'
      }`;

      saveHistoryList([
        {
          id: `${qs}-${Date.now()}`,
          label,
          query: qs,
          cucName: preview.cucName,
        },
        ...history.filter((h) => h.query !== qs),
      ]);

      router.replace(`/phuong-dong/tu-vi?${qs}`, { scroll: false });
      setChartCompletionPulse((n) => n + 1);
      playRitualSfx();
      notifyReadingCompletedForInstallHint();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Ngày sinh không hợp lệ trong khoảng 1900–2100.'
      );
    }
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === 'undefined') return;
    const qs = serializeBirthSearchParams({
      date: activeInput.date,
      calendar: activeInput.calendar,
      isLeapMonth: activeInput.isLeapMonth,
      time: activeInput.time,
      gender: activeInput.gender,
      tzOffsetMinutes: activeInput.tzOffsetMinutes,
    });
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/chia-se/tu-vi?${qs}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua
    }
  };

  // Tam Hợp & Xung Chiếu của cung đang chọn
  const xungChi = (activeChi + 6) % 12;
  const tamHopA = (activeChi + 4) % 12;
  const tamHopB = (activeChi + 8) % 12;

  const pActive = gridCenterPoint(activeChi);
  const pXung = gridCenterPoint(xungChi);
  const pTamA = gridCenterPoint(tamHopA);
  const pTamB = gridCenterPoint(tamHopB);

  const stepMobilePalace = (delta: -1 | 1) => {
    const nextIdx = (activeMobileRoleIndex + delta + 12) % 12;
    setSelectedChiOverride(orderedPalacesByRole[nextIdx].chiIndex);
  };

  const chartSignatureKey = `${chart.lunarDay.jd}-${chart.hourPillar.chiIndex}-${chart.gender}`;
  const matchedPatternCount = patternMatches.filter((p) => p.matched).length;
  const activeSingleTuHoaRay = activeTuHoaFilter
    ? tuHoaRays.find((r) => r.key === activeTuHoaFilter) ?? null
    : null;

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-primary bg-accent-primary/15 px-4 py-3 text-sm text-surface-text"
        >
          <strong className="text-accent-text">Thông tin liên kết chưa hợp lệ: </strong>
          {parsedUrl.message}
        </div>
      ) : null}

      {/* Biểu mẫu lập lá số Tử Vi */}
      <form
        onSubmit={handleSubmit}
        className="rounded border border-metal/50 bg-bg-elevated p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-metal font-medium">
              Ngày Sinh (1900–2100)
            </span>
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              required
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs uppercase tracking-wider text-metal font-medium">
              Hệ Lịch &amp; Giới Tính
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCalendar(calendar === 'solar' ? 'lunar' : 'solar');
                  if (calendar === 'lunar') setIsLeapMonth(false);
                }}
                className="touch-target px-2.5 py-2 rounded border border-metal/50 bg-bg text-xs sm:text-sm text-surface-text cursor-pointer"
              >
                {calendar === 'solar' ? 'Dương lịch' : 'Âm lịch'}
              </button>
              <button
                type="button"
                onClick={() => setGender(gender === 'nam' ? 'nu' : 'nam')}
                className="touch-target px-2.5 py-2 rounded border border-metal bg-accent-secondary text-on-accent-secondary text-xs sm:text-sm font-medium cursor-pointer"
              >
                {gender === 'nam' ? 'Nam mệnh' : 'Nữ mệnh'}
              </button>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-metal font-medium">
              Giờ Sinh (Theo Canh Giờ)
            </span>
            <select
              disabled={unknownTime}
              value={
                hour === 23
                  ? 23
                  : CHI_TWELVE_SLOTS.find(
                      (s) =>
                        Math.abs(s.hour - hour) <= 1 &&
                        s.hour === Math.floor((hour + 1) / 2) * 2
                    )?.hour ?? Math.floor(((hour + 1) % 24) / 2) * 2
              }
              onChange={(e) => {
                setHour(Number.parseInt(e.target.value, 10));
                setMinute(0);
              }}
              className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
            >
              {CHI_TWELVE_SLOTS.map((slot) => (
                <option key={slot.hour} value={slot.hour}>
                  Giờ {slot.label}
                </option>
              ))}
              <option value={23}>Giờ Dạ Tý (23:00–23:59)</option>
            </select>
          </label>

          <div className="flex flex-col justify-end gap-2">
            <label className="touch-target inline-flex items-center gap-2 text-sm text-surface-text cursor-pointer">
              <input
                type="checkbox"
                checked={unknownTime}
                onChange={(e) => setUnknownTime(e.target.checked)}
                className="w-4 h-4 accent-[#c0392b]"
              />
              <span>Không rõ giờ sinh</span>
            </label>

            {calendar === 'lunar' ? (
              <label className="touch-target inline-flex items-center gap-2 text-sm text-surface-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLeapMonth}
                  onChange={(e) => setIsLeapMonth(e.target.checked)}
                  className="w-4 h-4 accent-[#c0392b]"
                />
                <span>Tháng nhuận</span>
              </label>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-metal/25 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-metal font-medium">Dạ Tý (23h–24h):</span>
            <button
              type="button"
              onClick={() => setLateRatMode('next-day-at-23')}
              className={`touch-target px-3 py-1.5 rounded border text-xs cursor-pointer ${
                lateRatMode === 'next-day-at-23'
                  ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                  : 'border-metal/40 bg-bg text-text-muted'
              }`}
            >
              Đổi ngày lúc 23:00
            </button>
            <button
              type="button"
              onClick={() => setLateRatMode('same-day-until-24')}
              className={`touch-target px-3 py-1.5 rounded border text-xs cursor-pointer ${
                lateRatMode === 'same-day-until-24'
                  ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                  : 'border-metal/40 bg-bg text-text-muted'
              }`}
            >
              Giữ ngày cũ đến 24:00
            </button>
          </div>

          <button
            type="submit"
            className="jade-plaque-btn sword-sheen touch-target px-6 py-2.5 font-heading text-base font-semibold cursor-pointer"
          >
            An Sao Lập Lá Số Tử Vi
          </button>
        </div>

        {formError ? (
          <p role="alert" className="text-xs text-accent-text">
            {formError}
          </p>
        ) : null}
      </form>

      {/* Cảnh báo & Ghi chú Lập Xuân - Tết */}
      {chart.warnings.length > 0 || chart.notes.length > 0 ? (
        <div className="rounded border border-metal/50 bg-bg-elevated p-4 space-y-2 text-xs sm:text-sm">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-accent-text font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Ghi Chú Lập Lá Số</span>
          </p>
          <ul className="space-y-1 text-surface-text">
            {chart.warnings.map((w) => (
              <li key={w}>· {WARNING_LABELS[w]}</li>
            ))}
            {chart.notes.map((n, idx) => (
              <li key={idx}>· {n}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Thanh điều khiển Mobile (375px): Trước / Sau & Toàn bàn */}
      <div className="flex lg:hidden items-center justify-between gap-2 rounded border border-metal/45 bg-bg-elevated p-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepMobilePalace(-1)}
            aria-label="Cung trước"
            disabled={mobileFullBoard}
            className="touch-target inline-flex items-center justify-center rounded border border-metal/50 bg-bg px-3 text-surface-text disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="px-2 text-xs font-medium text-surface-text">
            {mobileFullBoard
              ? 'Chế độ Toàn bàn'
              : `Cung ${orderedPalacesByRole[activeMobileRoleIndex].palaceName} (${activeMobileRoleIndex + 1}/12)`}
          </span>
          <button
            type="button"
            onClick={() => stepMobilePalace(1)}
            aria-label="Cung sau"
            disabled={mobileFullBoard}
            className="touch-target inline-flex items-center justify-center rounded border border-metal/50 bg-bg px-3 text-surface-text disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileFullBoard((v) => !v)}
          aria-pressed={mobileFullBoard}
          className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal bg-accent-secondary text-on-accent-secondary text-xs font-medium cursor-pointer"
        >
          {mobileFullBoard ? (
            <>
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xem từng cung</span>
            </>
          ) : (
            <>
              <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Toàn bàn</span>
            </>
          )}
        </button>
      </div>

      {/* MOBILE (< lg): Vuốt thẻ có nút Trước/Sau dễ đọc ở 375 px */}
      {!mobileFullBoard ? (
        <div className="lg:hidden space-y-4">
          {/* Tóm tắt Trung Cung trên Mobile + Ấn triện đóng xuống */}
          <div
            key={`mobile-seal-${chartSignatureKey}`}
            className="rounded border border-metal/50 bg-bg-elevated p-4 flex items-center justify-between gap-3"
          >
            <div className="space-y-1 text-xs">
              <p className="text-metal font-semibold uppercase tracking-wider">
                {chart.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · {chart.cucName}
              </p>
              <p className="text-surface-text font-heading text-lg font-bold">
                {chart.lunarDay.yearPillar.name} · {chart.menhElementName}
              </p>
              <p className="text-text-muted">
                Âm lịch {formatLunarDate(chart.lunarDay)} · Giờ {chart.hourPillar.chi}
              </p>
            </div>
            <CinnabarSealStamp label="TỬ VI" subLabel="LÁ SỐ" />
          </div>

          <div
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartXRef.current = null;
              if (startX !== null && endX !== null) {
                const dx = endX - startX;
                if (Math.abs(dx) > 48) {
                  stepMobilePalace(dx < 0 ? 1 : -1);
                }
              }
            }}
          >
            <PalaceCard
              palace={orderedPalacesByRole[activeMobileRoleIndex]}
              isSelected
              relationTag="Vuốt ngang hoặc bấm Trước / Sau"
              tuHoaHighlight={null}
              onSelect={() => {}}
              onInspectStar={(star) =>
                setInspectedStar({
                  star,
                  palaceName: orderedPalacesByRole[activeMobileRoleIndex].palaceName,
                  chiName: orderedPalacesByRole[activeMobileRoleIndex].chiName,
                })
              }
            />
          </div>

          {/* Dải chọn nhanh 12 cung snap-x */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2 pb-2">
            {orderedPalacesByRole.map((palace) => {
              const isCurrent = palace.chiIndex === activeChi;
              return (
                <button
                  key={palace.chiIndex}
                  type="button"
                  onClick={() => setSelectedChiOverride(palace.chiIndex)}
                  className={`touch-target snap-start shrink-0 px-3.5 py-2 rounded border text-xs font-medium cursor-pointer ${
                    isCurrent
                      ? 'border-metal bg-accent-primary text-on-accent-primary'
                      : 'border-metal/40 bg-bg-elevated text-surface-text'
                  }`}
                >
                  {palace.palaceName} ({palace.chiName})
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Ngọc bài ngang giới thiệu nhanh tên lá số hiện hành */}
      <div className="flex justify-center">
        <JadePlaqueCard
          eyebrow={`${chart.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · ${chart.cucName}`}
          title={`Tuổi ${chart.lunarDay.yearPillar.name}`}
          summary={`Bản Mệnh ${chart.menhElementName} · Cung Mệnh tại ${chart.palaces[chart.menhChiIndex].chiName}`}
          meta={`Âm lịch ${formatLunarDate(chart.lunarDay)} · Giờ ${chart.hourPillar.chi}`}
        />
      </div>

      {/* BỐ CỤC CHÍNH: Thiên Bàn 4×4 (có Tia Nối Tứ Hóa) + Cột Nhận Diện Cách Cục */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Cột trái (9/12 trên màn lớn): Trận Pháp Thiên Bàn 4×4 gồm 12 Ngọc Bài & Bát Quái Trung Tâm */}
        <div
          className={`xl:col-span-9 ${
            mobileFullBoard ? 'block overflow-x-auto pb-2' : 'hidden lg:block'
          }`}
        >
          <div className="halo-jade relative min-w-[760px] rounded-md border border-jade/45 bg-bg-deep p-2.5 shadow-[0_0_38px_-14px_rgba(111,211,193,0.34)]">
            {/* Lập xong lá số: trận pháp bừng sáng linh quang một lần rồi dịu xuống */}
            <div
              key={`formation-ignite-${chartSignatureKey}-${chartCompletionPulse}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-md z-20 animate-formation-ignite"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(111, 211, 193, 0.28) 0%, rgba(111, 211, 193, 0.1) 46%, rgba(10, 15, 26, 0) 76%)',
                boxShadow: 'inset 0 0 42px rgba(111, 211, 193, 0.48)',
              }}
            />

            {/* Lớp SVG nằm hoàn toàn dưới chữ (z-0, pointer-events-none):
                - Đường nối Tam Hợp / Xung Chiếu ẩn êm dưới nền đặc của 12 ngọc bài và ô Trung Cung (z-10).
                - Tia Tứ Hóa MẶC ĐỊNH ẨN; khi chọn/hover 1 Hóa vẽ duy nhất 1 tia linh quang --jade (vẽ dần bằng stroke-dashoffset). */}
            <svg
              viewBox="0 0 800 600"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-0"
            >
              <line
                x1={pActive.x}
                y1={pActive.y}
                x2={pXung.x}
                y2={pXung.y}
                stroke="#f07167"
                strokeWidth="1.3"
                strokeDasharray="6 4"
                strokeOpacity="0.45"
              />
              <polygon
                points={`${pActive.x},${pActive.y} ${pTamA.x},${pTamA.y} ${pTamB.x},${pTamB.y}`}
                stroke="#6fd3c1"
                strokeWidth="1.3"
                strokeOpacity="0.42"
                fill="none"
              />

              {activeSingleTuHoaRay ? (
                <g key={`single-ray-${activeSingleTuHoaRay.key}-${chartSignatureKey}`}>
                  {/* Vầng linh quang --jade mềm quanh tia */}
                  <line
                    x1={activeSingleTuHoaRay.start.x}
                    y1={activeSingleTuHoaRay.start.y}
                    x2={activeSingleTuHoaRay.end.x}
                    y2={activeSingleTuHoaRay.end.y}
                    stroke="#6fd3c1"
                    strokeWidth="5"
                    strokeOpacity="0.24"
                    strokeLinecap="round"
                    className="animate-stroke-draw"
                  />
                  {/* Lõi tia linh quang --jade vẽ dần bằng stroke-dashoffset */}
                  <line
                    x1={activeSingleTuHoaRay.start.x}
                    y1={activeSingleTuHoaRay.start.y}
                    x2={activeSingleTuHoaRay.end.x}
                    y2={activeSingleTuHoaRay.end.y}
                    stroke="#6fd3c1"
                    strokeWidth="1.8"
                    strokeOpacity="0.92"
                    strokeLinecap="round"
                    className="animate-stroke-draw"
                  />
                  <circle
                    cx={activeSingleTuHoaRay.end.x}
                    cy={activeSingleTuHoaRay.end.y}
                    r="3.8"
                    fill="#6fd3c1"
                    fillOpacity="0.9"
                  />
                </g>
              ) : null}
            </svg>

            {/* Toàn bộ nội dung chữ, thẻ 12 Cung và Ô Trung Tâm ở lớp z-10 với nền đặc (không bị tia cắt ngang) */}
            <div className="relative z-10 grid grid-cols-4 grid-rows-4 gap-1.5">
              {chart.palaces.map((palace) => {
                const pos = CHI_GRID_POS[palace.chiIndex];
                const isSelected = palace.chiIndex === activeChi;
                const isSingleTuHoaTarget =
                  activeSingleTuHoaRay?.chiIndex === palace.chiIndex;

                const relationTag =
                  palace.chiIndex === activeChi
                    ? 'Đang chọn'
                    : palace.chiIndex === xungChi
                      ? 'Xung Chiếu'
                      : palace.chiIndex === tamHopA || palace.chiIndex === tamHopB
                        ? 'Tam Hợp'
                        : undefined;

                return (
                  <div
                    key={palace.chiIndex}
                    style={{
                      gridRowStart: pos.row + 1,
                      gridColumnStart: pos.col + 1,
                    }}
                  >
                    <PalaceCard
                      palace={palace}
                      isSelected={isSelected}
                      relationTag={relationTag}
                      tuHoaHighlight={
                        isSingleTuHoaTarget && activeSingleTuHoaRay
                          ? activeSingleTuHoaRay.key
                          : null
                      }
                      onSelect={() => {
                        setSelectedChiOverride(palace.chiIndex);
                        playTabOrPalaceSfx();
                      }}
                      onInspectStar={(star) =>
                        setInspectedStar({
                          star,
                          palaceName: palace.palaceName,
                          chiName: palace.chiName,
                        })
                      }
                    />
                  </div>
                );
              })}

              {/* Ô Thiên Bàn Trung Tâm 2×2: đặt Bát Quái linh quang xoay chậm (120s) ở lớp nền z-0 dưới chữ */}
              <div
                style={{ gridRow: '2 / span 2', gridColumn: '2 / span 2' }}
                className="relative overflow-hidden m-3.5 rounded-[12px_4px_12px_4px] border border-jade/55 bg-surface p-4 sm:p-5 flex flex-col justify-between text-center shadow-[inset_0_0_28px_-10px_rgba(111,211,193,0.22)]"
              >
                {/* Trận bàn Bát Quái xoay chậm ở tâm Thiên Bàn (dừng tự động khi offscreen/tab ẩn) */}
                <PauseWhenOffscreen className="pointer-events-none absolute inset-0 flex items-center justify-center z-0 opacity-[0.16]">
                  <svg
                    viewBox="0 0 260 260"
                    fill="none"
                    aria-hidden="true"
                    className="w-[235px] h-[235px]"
                  >
                    <g className="animate-bagua-120s">
                      <circle cx="130" cy="130" r="118" stroke="#6fd3c1" strokeWidth="1.1" />
                      <circle cx="130" cy="130" r="92" stroke="#6fd3c1" strokeWidth="0.9" strokeDasharray="3 5" />
                      <polygon
                        points="130,18 209,51 242,130 209,209 130,242 51,209 18,130 51,51"
                        stroke="#6fd3c1"
                        strokeWidth="1"
                      />
                      {CENTER_BAGUA_GLYPHS.map((glyph, idx) => {
                        const deg = idx * 45;
                        const rad = ((deg - 90) * Math.PI) / 180;
                        const x = 130 + 105 * Math.cos(rad);
                        const y = 130 + 105 * Math.sin(rad);
                        return (
                          <text
                            key={glyph}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#6fd3c1"
                            fontSize="14"
                            transform={`rotate(${deg} ${x} ${y})`}
                          >
                            {glyph}
                          </text>
                        );
                      })}
                    </g>
                    <g className="animate-bagua-inner-160s">
                      <circle cx="130" cy="130" r="64" stroke="#6fd3c1" strokeWidth="0.9" />
                      <circle cx="130" cy="130" r="32" stroke="#6fd3c1" strokeWidth="0.8" strokeDasharray="2 4" />
                    </g>
                  </svg>
                </PauseWhenOffscreen>

                {/* Vầng linh quang lan tỏa nhẹ từ ô trung tâm khi lập xong lá số */}
                <div
                  key={`center-bloom-${chartSignatureKey}-${chartCompletionPulse}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 animate-center-bloom"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(111, 211, 193, 0.36) 0%, rgba(111, 211, 193, 0.14) 45%, rgba(10, 15, 26, 0) 75%)',
                  }}
                />
                <div
                  key={`desktop-seal-${chartSignatureKey}-${chartCompletionPulse}`}
                  className="relative z-10 flex items-start justify-between gap-2 text-left"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-jade font-semibold">
                      Lá Số Đã Thành · Trận Pháp Tử Vi
                    </p>
                    <h2 className="font-heading text-2xl font-bold text-moon mt-0.5">
                      {chart.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · {chart.cucName}
                    </h2>
                  </div>
                  <CinnabarSealStamp label="TỬ VI" subLabel="THIÊN BÀN" />
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-left border-y border-jade/25 py-2.5">
                  <div>
                    <span className="text-text-muted">Dương lịch: </span>
                    <strong className="text-surface-text">
                      {formatIsoSolarDate(chart.solarDate)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-text-muted">Âm lịch: </span>
                    <strong className="text-surface-text">
                      {formatLunarDate(chart.lunarDay)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-text-muted">Năm sinh: </span>
                    <strong className="text-surface-text">
                      {chart.lunarDay.yearPillar.name}
                    </strong>
                  </div>
                  <div>
                    <span className="text-text-muted">Giờ sinh: </span>
                    <strong className="text-surface-text">
                      {chart.hourPillar.name}
                    </strong>
                  </div>
                  <div>
                    <span className="text-text-muted">Bản Mệnh: </span>
                    <strong className="text-metal">{chart.menhElementName}</strong>
                  </div>
                  <div>
                    <span className="text-text-muted">Đại Hạn: </span>
                    <strong className="text-surface-text">
                      {chart.direction === 'thuan' ? 'Đi Thuận' : 'Đi Nghịch'}
                    </strong>
                  </div>
                </div>

                {/* Dải 4 thẻ Tứ Hóa: chỉ khi hover hoặc click mới vẽ duy nhất 1 tia linh quang --jade tương ứng */}
                <div className="relative z-10 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-widest text-jade">
                    Tứ Hóa ({chart.lunarDay.yearPillar.can}) — Rê chuột hoặc bấm thẻ để dẫn tia linh quang
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {tuHoaRays.map((ray) => {
                      const meta = TU_HOA_BADGE[ray.key];
                      const active = activeTuHoaFilter === ray.key;
                      const isPinned = pinnedTuHoa === ray.key;
                      return (
                        <button
                          key={ray.key}
                          type="button"
                          aria-pressed={isPinned}
                          onMouseEnter={() => setHoveredTuHoa(ray.key)}
                          onMouseLeave={() => setHoveredTuHoa(null)}
                          onFocus={() => setHoveredTuHoa(ray.key)}
                          onBlur={() => setHoveredTuHoa(null)}
                          onClick={() => {
                            playTabOrPalaceSfx();
                            setPinnedTuHoa((prev) =>
                              prev === ray.key ? null : ray.key
                            );
                          }}
                          className={`px-1.5 py-1 rounded border text-[11px] leading-tight text-center transition-colors duration-300 cursor-pointer ${
                            active
                              ? 'border-jade bg-bg text-moon ring-1 ring-inset ring-jade shadow-[0_0_12px_-3px_rgba(111,211,193,0.45)]'
                              : 'border-jade/30 bg-bg text-text-muted hover:border-jade/75 hover:text-moon'
                          }`}
                        >
                          <span
                            className="block font-semibold"
                            style={{ color: meta.labelColor }}
                          >
                            {meta.label}
                          </span>
                          <span className="block text-[10px] text-moon truncate">
                            {ray.starName} ({ray.chiName})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareUrl}
                      className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/55 bg-bg text-surface-text cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-metal" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-metal" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Đã chép link' : 'Chia sẻ lá số'}</span>
                    </button>
                    <ShareCard9x16Button
                      badge={chart.cucName.toUpperCase()}
                      headline={`${chart.lunarDay.yearPillar.name} · ${chart.menhElementName}`}
                      subtitle={`${chart.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · Đại Hạn ${chart.direction === 'thuan' ? 'Thuận' : 'Nghịch'}`}
                      highlights={[
                        {
                          label: 'Cung Mệnh',
                          value: `${chart.palaces[chart.menhChiIndex].chiName} (${chart.palaces[chart.menhChiIndex].majorStars[0]?.name ?? 'Vô Chính Diệu'})`,
                        },
                        {
                          label: 'Cung Thân',
                          value: chart.palaces[chart.thanChiIndex].chiName,
                        },
                        { label: 'Bản Mệnh', value: chart.menhElementName },
                        { label: 'Cục', value: chart.cucName },
                      ]}
                      sharePath={`/chia-se/tu-vi?${serializeBirthSearchParams({
                        date: activeInput.date,
                        calendar: activeInput.calendar,
                        isLeapMonth: activeInput.isLeapMonth,
                        time: activeInput.time,
                        gender: activeInput.gender,
                        tzOffsetMinutes: activeInput.tzOffsetMinutes,
                      })}`}
                      fileName="la-so-tu-vi.png"
                    />
                  </div>
                  <span className="text-[11px] text-text-muted">
                    Bấm cung để nối Tam Hợp · Bấm sao xem chi tiết
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải (3/12 trên màn lớn): Khối Nhận diện Cách Cục */}
        <aside
          aria-label="Nhận diện Cách Cục Lá Số"
          className="xl:col-span-3 rounded border border-metal/50 bg-bg-elevated p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-2 border-b border-metal/30 pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-metal font-medium inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tam Phương Tứ Chính</span>
              </p>
              <h3 className="font-heading text-xl font-bold text-surface-text mt-0.5">
                Nhận Diện Cách Cục
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded bg-accent-primary text-on-accent-primary border border-metal text-xs font-semibold shrink-0">
              {matchedPatternCount} Khớp
            </span>
          </div>

          <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {patternMatches.map((pattern) => (
              <div
                key={pattern.id}
                className={`rounded border p-3 space-y-1.5 transition-colors ${
                  pattern.matched
                    ? 'border-metal bg-bg ring-1 ring-inset ring-accent-primary/45'
                    : 'border-metal/25 bg-bg/50 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-heading text-base font-bold text-surface-text leading-snug">
                    {pattern.name}
                  </h4>
                  {pattern.matched ? (
                    <span className="animate-seal-stamp px-2 py-0.5 rounded-xs bg-accent-primary text-on-accent-primary border border-metal text-[11px] font-bold uppercase tracking-wider shrink-0">
                      Khớp
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded-xs border border-metal/30 text-[10px] text-text-muted shrink-0">
                      Không khớp
                    </span>
                  )}
                </div>

                <p className="text-xs text-text-muted leading-relaxed">
                  {pattern.summary}
                </p>

                {pattern.matched && pattern.matchedPalaces.length > 0 ? (
                  <p className="text-[11px] text-metal pt-1 border-t border-metal/20">
                    Hội tại: {pattern.matchedPalaces.join(' · ')}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Popover chi tiết sao hỗ trợ bàn phím & ARIA */}
      {inspectedStar ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`Chi tiết sao ${inspectedStar.star.name}`}
          className="rounded border-2 border-metal bg-bg-elevated p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Cung {inspectedStar.palaceName} ({inspectedStar.chiName}) ·{' '}
              {inspectedStar.star.kind === 'chinh-tinh' ? 'Chính Tinh' : 'Phụ Tinh'}
            </p>
            <h3 className="font-heading text-2xl font-bold text-surface-text flex flex-wrap items-center gap-2">
              <span>{inspectedStar.star.name}</span>
              {inspectedStar.star.brightness ? (
                <BrightnessSealStamp code={inspectedStar.star.brightness} />
              ) : null}
              {inspectedStar.star.tuHoa ? (
                <span className="text-sm text-metal">
                  · {TU_HOA_BADGE[inspectedStar.star.tuHoa].label}
                </span>
              ) : null}
            </h3>
            <p className="text-xs sm:text-sm text-text-muted">
              Tính chất:{' '}
              {inspectedStar.star.nature === 'cat'
                ? 'Cát tinh trợ lực'
                : inspectedStar.star.nature === 'hung'
                  ? 'Sát/Bại tinh cần tiết chế'
                  : 'Trung tính linh hoạt theo hội sao'}
              .
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {inspectedStar.star.kind === 'chinh-tinh' ? (
              <Link
                href={`/phuong-dong/sao/${inspectedStar.star.id}`}
                className="touch-target inline-flex items-center px-4 py-2 rounded border border-metal bg-accent-primary text-on-accent-primary text-xs sm:text-sm font-medium"
              >
                Mở hồ sơ sao {inspectedStar.star.name} →
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => setInspectedStar(null)}
              aria-label="Đóng chi tiết sao"
              className="touch-target inline-flex items-center justify-center rounded border border-metal/50 bg-bg px-3 text-surface-text cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* KHI BẤM VÀO BẤT KỲ CUNG NÀO TRÊN THIÊN BÀN: Giải thích chi tiết từng sao & Tam Phương Tứ Chính */}
      <section
        key={`palace-panel-${activeChi}-${chartSignatureKey}`}
        aria-label={`Giải thích chi tiết cung ${selectedPalaceDetail.palaceName}`}
        className="animate-reveal-once rounded border border-gold-muted/55 bg-surface p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-metal/30 pb-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-metal font-medium">
              Giải Mã Cung Đang Chọn Trên Thiên Bàn · Bấm Vào Từng Cung Để Đổi
            </p>
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text flex flex-wrap items-center gap-2.5">
              <span>
                Cung {selectedPalaceDetail.palaceName} (Tọa {selectedPalaceDetail.chiName})
              </span>
              {selectedPalaceDetail.isThan ? (
                <span className="px-2.5 py-0.5 rounded bg-accent-primary text-on-accent-primary text-xs font-semibold">
                  Thân Cư Tại Đây
                </span>
              ) : null}
              <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal font-medium">
                Đại vận {selectedPalaceDetail.daiHanAge} tuổi
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-text-muted">
              {selectedPalaceDetail.domainSummary}
            </p>
          </div>
        </div>

        {selectedPalaceDetail.tuanTrietNote ? (
          <div className="rounded border border-metal/40 bg-bg px-4 py-3 text-xs sm:text-sm text-surface-text">
            <strong className="text-metal">Ảnh hưởng Tuần / Triệt: </strong>
            {selectedPalaceDetail.tuanTrietNote}
          </div>
        ) : null}

        {/* Bảng giải thích từng sao tọa thủ trong cung */}
        <div className="space-y-2.5">
          <h4 className="font-heading text-lg font-bold text-metal">
            Vai Trò &amp; Trạng Thái Từng Sao Tọa Thủ Tại Cung {selectedPalaceDetail.palaceName}
          </h4>

          {selectedPalaceDetail.starsBreakdown.length === 0 ? (
            <p className="rounded border border-metal/30 bg-bg p-4 text-xs sm:text-sm text-text-muted">
              Cung này hiện Vô Chính Diệu và không có phụ tinh trọng yếu đóng trực tiếp — sức mạnh của cung dựa chủ yếu vào các sao từ cung đối diện xung chiếu sang.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedPalaceDetail.starsBreakdown.map((st) => (
                <div
                  key={st.id}
                  className="rounded border border-metal/35 bg-bg p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-lg font-bold text-surface-text">
                      {st.name}
                    </span>
                    <span className="px-2 py-0.5 rounded border border-metal/45 text-[11px] text-metal font-medium">
                      {st.kindLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-accent-text font-medium">
                    {st.stateLabel}
                  </p>
                  <p className="text-xs sm:text-sm text-surface-text/90 leading-relaxed">
                    {st.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Các cung Tam Phương Tứ Chính đang hội chiếu về */}
        <div className="space-y-2.5 pt-2 border-t border-metal/25">
          <h4 className="font-heading text-lg font-bold text-metal">
            Ba Cung Tam Phương Tứ Chính Chiếu Về Cung {selectedPalaceDetail.palaceName}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {selectedPalaceDetail.conjoinedPalaces.map((cp) => (
              <div
                key={`${cp.relation}-${cp.chiName}`}
                className="rounded border border-metal/30 bg-bg p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-bold text-surface-text">
                    Cung {cp.palaceName} ({cp.chiName})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-[10px] font-semibold">
                    {cp.relation}
                  </span>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  {cp.starsSummary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BẢN LUẬN GIẢI CHI TIẾT LÁ SỐ TỬ VI TRÊN NỀN GIẤY SÁNG YÊN TĨNH (giay-sang.webp + mep-giay.webp) */}
      <LightPaperReadingBox ariaLabel="Bản luận giải chi tiết lá số Tử Vi">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#18564f]/25 pb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#18564f] font-bold">
                Luận Giải Chuyên Sâu · Tổng Hợp Từ Cấu Trúc Sao Trên Lá Số
              </p>
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#1c1b22]">
                Bản Luận Giải Mệnh – Thân – Cục &amp; Tứ Trọng Cung
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Chuyển mục luận giải Tử Vi"
              className="inline-grid grid-cols-2 rounded border border-[#18564f]/35 bg-[#faf3e3]/85 p-1 gap-1 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={readingTab === 'overview'}
                onClick={() => setReadingTab('overview')}
                className={`touch-target px-3.5 py-1.5 rounded text-xs sm:text-sm font-heading font-bold cursor-pointer transition-colors ${
                  readingTab === 'overview'
                    ? 'bg-[#18564f] text-[#faf3e3]'
                    : 'text-[#3f3a34] hover:text-[#1c1b22]'
                }`}
              >
                Mệnh – Thân – Cục
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={readingTab === 'four-palaces'}
                onClick={() => setReadingTab('four-palaces')}
                className={`touch-target px-3.5 py-1.5 rounded text-xs sm:text-sm font-heading font-bold cursor-pointer transition-colors ${
                  readingTab === 'four-palaces'
                    ? 'bg-[#18564f] text-[#faf3e3]'
                    : 'text-[#3f3a34] hover:text-[#1c1b22]'
                }`}
              >
                4 Cung Trọng Yếu
              </button>
            </div>
          </div>

          {readingTab === 'overview' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <article className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 p-4 sm:p-5 space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                  1. Gốc Bản Mệnh Năm Sinh
                </p>
                <h4 className="font-heading text-xl font-bold text-[#1c1b22]">
                  {deepReading.overview.napAmTitle}
                </h4>
                <p className="text-base text-[#1c1b22] leading-[1.7]">
                  {deepReading.overview.napAmParagraph}
                </p>
              </article>

              <article className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 p-4 sm:p-5 space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                  2. Thế Đứng Âm Dương Năm Sinh &amp; Cung Mệnh
                </p>
                <h4 className="font-heading text-xl font-bold text-[#1c1b22]">
                  {deepReading.overview.amDuongTitle}
                </h4>
                <p className="text-base text-[#1c1b22] leading-[1.7]">
                  {deepReading.overview.amDuongParagraph}
                </p>
              </article>

              <article className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 p-4 sm:p-5 space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                  3. Tương Quan Giữa Bản Mệnh &amp; Cục
                </p>
                <h4 className="font-heading text-xl font-bold text-[#1c1b22]">
                  {deepReading.overview.menhCucTitle}
                </h4>
                <p className="text-base text-[#1c1b22] leading-[1.7]">
                  {deepReading.overview.menhCucParagraph}
                </p>
              </article>

              <article className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 p-4 sm:p-5 space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#18564f] font-bold">
                  4. Hướng Hậu Vận Theo Cung An Thân
                </p>
                <h4 className="font-heading text-xl font-bold text-[#1c1b22]">
                  {deepReading.overview.thanTitle}
                </h4>
                <p className="text-base text-[#1c1b22] leading-[1.7]">
                  {deepReading.overview.thanParagraph}
                </p>
              </article>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {deepReading.fourKeyPalaces.map((kp) => (
                <article
                  key={kp.palaceId}
                  className="rounded border border-[#18564f]/25 bg-[#faf3e3]/80 p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="border-b border-[#18564f]/20 pb-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-heading text-xl sm:text-2xl font-bold text-[#1c1b22]">
                          Cung {kp.palaceName} ({kp.chiName})
                        </h4>
                        <span className="text-xs text-[#9e1f18] font-bold">
                          Trọng Cung
                        </span>
                      </div>
                      <p className="text-xs text-[#18564f] font-semibold mt-0.5">
                        Chính tinh: {kp.headline}
                      </p>
                    </div>

                    <p className="text-base text-[#1c1b22] leading-[1.7]">
                      {kp.paragraphs[0]}
                    </p>
                    <p className="text-base text-[#3f3a34] leading-[1.7]">
                      {kp.paragraphs[1]}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#18564f]/15">
                    {kp.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="px-2 py-0.5 rounded border border-[#18564f]/30 bg-[#f1e5cb]/80 text-[11px] font-medium text-[#1c1b22]"
                      >
                        {hl}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </LightPaperReadingBox>

      {/* Bảng Sách Cổ Giấy Dó Kẻ Cột Dọc: Tổng hợp 14 Chính Tinh & Dấu Triện Độ Sáng */}
      <section
        aria-label="Sách cổ tổng hợp 14 Chính Tinh trên lá số"
        className="rounded border border-metal/50 bg-bg-elevated p-5 sm:p-6 space-y-4 antique-book-columns"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-metal/30 pb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-metal font-medium">
              Cổ Thư Tinh Diệu · Đóng Dấu Độ Sáng Theo Nhịp
            </p>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-surface-text">
              14 Chính Tinh Tọa Thủ Trên Lá Số Hiện Hành
            </h3>
          </div>
          <Link
            href="/phuong-dong/sao"
            className="text-xs text-metal underline hover:text-surface-text"
          >
            Xem trọn bộ Cẩm Nang 14 Chính Tinh →
          </Link>
        </div>

        <div
          key={`book-seals-${chartSignatureKey}`}
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
        >
          {majorStarPlacements.map((item, idx) => (
            <Link
              key={item.star.id}
              href={`/phuong-dong/sao/${item.star.id}`}
              className="jade-tile sword-sheen touch-target p-3 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-1.5 border-b border-metal/20 pb-1.5">
                <span className="font-heading text-base font-bold text-surface-text leading-tight">
                  {item.star.name}
                </span>
                {item.star.brightness ? (
                  <BrightnessSealStamp
                    code={item.star.brightness}
                    delayMs={idx * 55}
                    compact
                  />
                ) : null}
              </div>

              <div className="space-y-0.5 text-xs">
                <p className="text-metal font-medium">
                  Cung {item.palaceName}
                </p>
                <p className="text-[11px] text-text-muted">
                  Tọa cung {item.chiName}
                  {item.star.tuHoa
                    ? ` · ${TU_HOA_BADGE[item.star.tuHoa].label}`
                    : ''}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Lịch sử tra cứu riêng tư trên thiết bị */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Lá Số Tử Vi Đã Lưu
            </h3>
            <p className="text-xs text-text-muted">
              Chỉ lưu riêng tư trên thiết bị này, không gửi lên máy chủ. Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={() => saveHistoryList([])}
              className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/45 bg-bg text-xs text-accent-text cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa tất cả</span>
            </button>
          ) : null}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-text-muted">Chưa có lá số nào được lưu.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded border border-metal/30 bg-bg px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    router.replace(`/phuong-dong/tu-vi?${item.query}`, {
                      scroll: false,
                    })
                  }
                  className="touch-target text-left min-w-0 cursor-pointer"
                >
                  <p className="text-sm font-heading font-semibold text-surface-text truncate">
                    {item.cucName}
                  </p>
                  <p className="text-[11px] text-text-muted truncate">{item.label}</p>
                </button>
                <button
                  type="button"
                  aria-label={`Xóa lá số ${item.label}`}
                  onClick={() =>
                    saveHistoryList(history.filter((h) => h.id !== item.id))
                  }
                  className="touch-target px-2 text-text-muted hover:text-accent-text cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Nên làm & Kiêng kỵ ứng với ngày xem (cuối trang Tử Vi) */}
      <DailyAdvisoryCard
        subject={{
          mode: 'tu-vi',
          yearChiIndex: chart.lunarDay.yearPillar.chiIndex,
          menhChiIndex: chart.menhChiIndex,
          menhElement: deepReading.menhBaseElement,
          subjectLabel: `Tuổi ${chart.lunarDay.yearPillar.name} · Bản Mệnh ${chart.menhElementName} · Cung Mệnh tại ${chart.palaces[chart.menhChiIndex].chiName}`,
        }}
      />
    </div>
  );
}

function PalaceCard({
  palace,
  isSelected,
  relationTag,
  tuHoaHighlight,
  onSelect,
  onInspectStar,
}: {
  palace: TuViPalace;
  isSelected: boolean;
  relationTag?: string;
  tuHoaHighlight: TuHoaKey | null;
  onSelect: () => void;
  onInspectStar: (star: TuViStarPlacement) => void;
}) {
  // Mỗi cung là một Ngọc Bài (.jade-tile) nền đặc (không bán trong suốt) để tia SVG z-0 không bao giờ cắt xuyên chữ
  const borderClasses = tuHoaHighlight
    ? 'border-jade !bg-surface-raised ring-2 ring-inset ring-jade shadow-[0_0_24px_-4px_rgba(111,211,193,0.58)]'
    : isSelected
      ? 'border-jade !bg-surface-raised ring-1 ring-inset ring-jade shadow-[0_0_18px_-4px_rgba(111,211,193,0.42)]'
      : relationTag === 'Xung Chiếu'
        ? 'border-cinnabar-text/85 !bg-surface-raised ring-1 ring-inset ring-cinnabar-text/55 shadow-[0_0_18px_-4px_rgba(240,113,103,0.36)]'
        : relationTag === 'Tam Hợp'
          ? 'border-jade/85 !bg-surface-raised ring-1 ring-inset ring-jade/60 shadow-[0_0_18px_-4px_rgba(111,211,193,0.4)]'
          : 'border-jade/30 !bg-surface hover:border-jade/70';

  return (
    <article
      className={`jade-tile h-full min-h-[145px] p-2.5 flex flex-col justify-between gap-2 transition-all duration-300 ${borderClasses}`}
    >
      {/* Đầu cung: Tên cung + Địa Chi + Nút chọn */}
      <div className="flex items-start justify-between gap-1 border-b border-metal/20 pb-1.5">
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={isSelected}
          className="text-left focus-visible:rounded cursor-pointer"
        >
          <span className="font-heading text-sm font-bold text-surface-text uppercase">
            {palace.palaceName}
          </span>
          {palace.isThan ? (
            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-accent-primary text-on-accent-primary text-[10px] font-medium">
              THÂN
            </span>
          ) : null}
          {relationTag ? (
            <span className="block text-[10px] text-metal font-medium">
              {relationTag}
            </span>
          ) : null}
        </button>

        <span className="text-[11px] font-medium text-metal shrink-0">
          {palace.chiName}
        </span>
      </div>

      {/* Chính Tinh */}
      <div className="space-y-1">
        {palace.majorStars.length === 0 ? (
          <p className="text-[11px] italic text-text-muted">Vô Chính Diệu</p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {palace.majorStars.map((star) => (
              <button
                key={star.id}
                type="button"
                onClick={() => onInspectStar(star)}
                aria-label={`Xem sao ${star.name}`}
                className="px-1.5 py-0.5 rounded border border-metal/45 bg-bg text-xs font-semibold text-surface-text hover:border-metal cursor-pointer"
              >
                {star.name}
                {star.brightness ? ` (${star.brightness})` : ''}
                {star.tuHoa ? ` · ${TU_HOA_BADGE[star.tuHoa].label}` : ''}
              </button>
            ))}
          </div>
        )}

        {/* Phụ Tinh */}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {palace.minorStars.map((star) => (
            <button
              key={star.id}
              type="button"
              onClick={() => onInspectStar(star)}
              aria-label={`Xem phụ tinh ${star.name}`}
              className={`text-[11px] px-1 rounded hover:underline cursor-pointer ${
                star.nature === 'hung' ? 'text-accent-text' : 'text-text-muted'
              }`}
            >
              {star.name}
              {star.tuHoa ? ` (${TU_HOA_BADGE[star.tuHoa].label})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Chân cung: Đại Hạn, Tiểu Hạn, Tuần/Triệt */}
      <div className="flex items-center justify-between gap-1 border-t border-metal/20 pt-1 text-[10px] text-text-muted">
        <span className="font-ritual font-bold text-metal">
          ĐH {palace.daiHanAge}
        </span>
        <div className="flex items-center gap-1">
          {palace.hasTuan ? (
            <span className="px-1 rounded bg-accent-secondary text-on-accent-secondary">
              TUẦN
            </span>
          ) : null}
          {palace.hasTriet ? (
            <span className="px-1 rounded bg-accent-primary text-on-accent-primary">
              TRIỆT
            </span>
          ) : null}
          <span>TH {palace.tieuHanChi}</span>
        </div>
      </div>
    </article>
  );
}
