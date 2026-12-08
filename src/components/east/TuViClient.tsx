'use client';

import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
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
import { computeTuViChart } from '@/lib/engines/tu-vi-engine';
import { formatLunarDate } from '@/lib/engines/lunar-calendar';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  parseBirthSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';
import { CinnabarSealStamp } from '@/components/east/EastScrollPrimitives';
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

function getServerHistory(): readonly SavedTuViProfile[] {
  return [];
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

const TU_HOA_BADGE: Record<
  NonNullable<TuViStarPlacement['tuHoa']>,
  { label: string; toneClass: string }
> = {
  loc: { label: 'Hóa Lộc', toneClass: 'border-metal text-metal' },
  quyen: { label: 'Hóa Quyền', toneClass: 'border-metal text-surface-text' },
  khoa: { label: 'Hóa Khoa', toneClass: 'border-metal/70 text-surface-text' },
  ky: { label: 'Hóa Kỵ', toneClass: 'border-accent-primary text-accent-text' },
};

const WARNING_LABELS: Record<ChartWarning, string> = {
  'unknown-birth-time':
    'Chưa rõ giờ sinh: lá số tạm an theo giờ Tý (00:00) để tham khảo cấu trúc.',
  'near-term-boundary': 'Ngày sinh gần điểm chuyển Tiết Khí.',
  'historic-timezone':
    'Giai đoạn 1959–1975 tại Việt Nam có lịch sử đổi múi giờ; vui lòng kiểm tra lại giờ sinh thực tế.',
  'rat-hour-ambiguous':
    'Giờ Dạ Tý (23:00–23:59): dùng công tắc Giờ Tý để so sánh cách tính giữ ngày cũ hoặc sang ngày hôm sau.',
  'ambiguous-sign-unknown-time':
    'Thiếu giờ sinh nên một số vị trí phụ thuộc giờ chỉ mang tính tham khảo.',
};

const CHI_TWELVE_SLOTS = [
  { hour: 0, label: 'Tý (23:00–00:59)' },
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

  // Chế độ hiển thị Mobile: thẻ từng cung hoặc Toàn bàn
  const [mobileFullBoard, setMobileFullBoard] = useState<boolean>(false);
  // Cung đang chọn để nối Tam Hợp / Xung Chiếu (và điều khiển thẻ Mobile)
  const [selectedChiOverride, setSelectedChiOverride] = useState<number | null>(
    null
  );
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

  const activeChi = selectedChiOverride ?? chart.menhChiIndex;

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
      setFormError('Vui lòng nhập ngày hợp lệ (YYYY-MM-DD).');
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

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-primary bg-accent-primary/15 px-4 py-3 text-sm text-surface-text"
        >
          <strong className="text-accent-text">Tham số URL chưa hợp lệ: </strong>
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
                CHI_TWELVE_SLOTS.find((s) =>
                  hour === 23 ? s.hour === 0 : Math.abs(s.hour - hour) <= 1 && s.hour === Math.floor((hour + 1) / 2) * 2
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
                className="w-4 h-4 accent-[#b3261e]"
              />
              <span>Không rõ giờ sinh</span>
            </label>

            {calendar === 'lunar' ? (
              <label className="touch-target inline-flex items-center gap-2 text-sm text-surface-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLeapMonth}
                  onChange={(e) => setIsLeapMonth(e.target.checked)}
                  className="w-4 h-4 accent-[#b3261e]"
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
            className="touch-target px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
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

      {/* Thanh điều khiển Mobile: Trước / Sau & Toàn bàn */}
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

      {/* MOBILE (< lg): Thẻ từng cung dễ đọc ở 375 px */}
      {!mobileFullBoard ? (
        <div className="lg:hidden space-y-4">
          {/* Tóm tắt Trung Cung trên Mobile */}
          <div className="rounded border border-metal/50 bg-bg-elevated p-4 flex items-center justify-between gap-3">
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

          <PalaceCard
            palace={orderedPalacesByRole[activeMobileRoleIndex]}
            isSelected
            relationTag="Đang xem"
            onSelect={() => {}}
            onInspectStar={(star) =>
              setInspectedStar({
                star,
                palaceName: orderedPalacesByRole[activeMobileRoleIndex].palaceName,
                chiName: orderedPalacesByRole[activeMobileRoleIndex].chiName,
              })
            }
          />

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

      {/* DESKTOP (và Mobile khi bấm Toàn bàn): Thiên Bàn 4×4 có SVG nối Tam Hợp & Xung Chiếu */}
      <div className={mobileFullBoard ? 'block overflow-x-auto pb-2' : 'hidden lg:block'}>
        <div className="relative min-w-[760px] rounded border-2 border-metal/65 bg-bg p-2">
          {/* Lớp SVG nối Tam Hợp & Xung Chiếu (chạy qua trung tâm lưới 4x4) */}
          <svg
            viewBox="0 0 800 600"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          >
            {/* Đường Xung Chiếu (nét đứt chu sa) */}
            <line
              x1={pActive.x}
              y1={pActive.y}
              x2={pXung.x}
              y2={pXung.y}
              stroke="#b3261e"
              strokeWidth="1.6"
              strokeDasharray="6 4"
              strokeOpacity="0.65"
            />
            {/* Tam giác Tam Hợp (nét vàng đồng mảnh) */}
            <polygon
              points={`${pActive.x},${pActive.y} ${pTamA.x},${pTamA.y} ${pTamB.x},${pTamB.y}`}
              stroke="#b08d3c"
              strokeWidth="1.4"
              strokeOpacity="0.55"
              fill="#b08d3c"
              fillOpacity="0.04"
            />
          </svg>

          <div className="relative z-20 grid grid-cols-4 grid-rows-4 gap-1.5">
            {chart.palaces.map((palace) => {
              const pos = CHI_GRID_POS[palace.chiIndex];
              const isSelected = palace.chiIndex === activeChi;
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
                    onSelect={() => setSelectedChiOverride(palace.chiIndex)}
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

            {/* Ô Thiên Bàn Trung Tâm 2×2 */}
            <div
              style={{ gridRow: '2 / span 2', gridColumn: '2 / span 2' }}
              className="rounded border border-metal/50 bg-bg-elevated/95 p-5 flex flex-col justify-between text-center"
            >
              <div className="flex items-start justify-between gap-2 text-left">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-metal font-medium">
                    THIÊN CƠ CÁC · TỬ VI ĐẨU SỐ
                  </p>
                  <h2 className="font-heading text-2xl font-bold text-surface-text mt-0.5">
                    {chart.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · {chart.cucName}
                  </h2>
                </div>
                <CinnabarSealStamp label="TỬ VI" subLabel="THIÊN BÀN" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-left border-y border-metal/25 py-3">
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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
                    realm="east"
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
                  Bấm vào cung để nối Tam Hợp · Bấm vào sao xem chi tiết
                </span>
              </div>
            </div>
          </div>
        </div>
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
            <h3 className="font-heading text-2xl font-bold text-surface-text">
              {inspectedStar.star.name}
              {inspectedStar.star.brightness
                ? ` (${inspectedStar.star.brightness})`
                : ''}
              {inspectedStar.star.tuHoa
                ? ` · ${TU_HOA_BADGE[inspectedStar.star.tuHoa].label}`
                : ''}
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

      {/* Lịch sử localStorage */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Lá Số Tử Vi Đã Lưu
            </h3>
            <p className="text-xs text-text-muted">
              Chỉ lưu trên máy bạn (<code>localStorage</code>). Nội dung mang tính giải trí, tham khảo.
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
    </div>
  );
}

function PalaceCard({
  palace,
  isSelected,
  relationTag,
  onSelect,
  onInspectStar,
}: {
  palace: TuViPalace;
  isSelected: boolean;
  relationTag?: string;
  onSelect: () => void;
  onInspectStar: (star: TuViStarPlacement) => void;
}) {
  return (
    <article
      className={`h-full min-h-[145px] rounded border p-2.5 flex flex-col justify-between gap-2 transition-colors ${
        isSelected
          ? 'border-metal bg-bg-elevated ring-1 ring-inset ring-metal'
          : relationTag
            ? 'border-metal/70 bg-bg-elevated/90'
            : 'border-metal/35 bg-bg-elevated/80'
      }`}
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
