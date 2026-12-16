'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Copy, Check } from 'lucide-react';
import type { SolarDate } from '@/lib/engines/types';
import {
  daysInGregorianMonth,
  formatIsoSolarDate,
  solarToJdn,
} from '@/lib/engines/time';
import { DIA_CHI, hourPillar } from '@/lib/engines/can-chi';
import { getSolarTermsForYear } from '@/lib/engines/solar-terms';
import {
  formatLunarDate,
  lunarToSolar,
  solarToLunar,
} from '@/lib/engines/lunar-calendar';
import { parseBirthSearchParams } from '@/lib/params';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;
const FULL_WEEKDAY_NAMES = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật',
] as const;

const CHI_HOUR_RANGES = [
  '23:00–00:59',
  '01:00–02:59',
  '03:00–04:59',
  '05:00–06:59',
  '07:00–08:59',
  '09:00–10:59',
  '11:00–12:59',
  '13:00–14:59',
  '15:00–16:59',
  '17:00–18:59',
  '19:00–20:59',
  '21:00–22:59',
] as const;

/**
 * Tính 6 Địa Chi thuộc Giờ Hoàng Đạo trong ngày dựa trên Địa Chi của ngày (quy tắc Thanh Long khởi giờ).
 */
function getAuspiciousHoursForDayChi(dayChiIndex: number): Array<{
  chiIndex: number;
  chiName: string;
  range: string;
}> {
  // Khởi Thanh Long tại: Tý(0) cho Dần/Thân(2,8); Dần(2) cho Mão/Dậu(3,9); Thìn(4) cho Thìn/Tuất(4,10);
  // Ngọ(6) cho Tỵ/Hợi(5,11); Thân(8) cho Tý/Ngọ(0,6); Tuất(10) cho Sửu/Mùi(1,7).
  const startMap = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6];
  const startChi = startMap[dayChiIndex % 12];
  // Các vị trí Hoàng Đạo so với cung khởi Thanh Long: +0 (Thanh Long), +1 (Minh Đường), +4 (Kim Quỹ),
  // +5 (Thiên Đức), +7 (Ngọc Đường), +10 (Tư Mệnh)
  const offsets = [0, 1, 4, 5, 7, 10];
  const indices = offsets
    .map((off) => (startChi + off) % 12)
    .sort((a, b) => a - b);

  return indices.map((idx) => ({
    chiIndex: idx,
    chiName: DIA_CHI[idx],
    range: CHI_HOUR_RANGES[idx],
  }));
}

function subscribeNoop(): () => void {
  return () => {};
}

function getClientTodayIso(): string {
  const now = new Date();
  const y = Math.min(2100, Math.max(1900, now.getFullYear()));
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getServerFallbackIso(): string {
  return '2026-02-17';
}

export function LichVanNienClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientTodayIso = useSyncExternalStore(
    subscribeNoop,
    getClientTodayIso,
    getServerFallbackIso
  );

  const parsedQuery = useMemo(
    () => parseBirthSearchParams(searchParams),
    [searchParams]
  );

  const defaultSolar: SolarDate = useMemo(() => {
    const [y, m, d] = clientTodayIso.split('-').map((n) => Number.parseInt(n, 10));
    return { year: y, month: m, day: d };
  }, [clientTodayIso]);

  const activeDate: SolarDate =
    parsedQuery.status === 'valid' ? parsedQuery.resolvedSolarDate : defaultSolar;

  // Khung đổi lịch Âm -> Dương trực tiếp
  const [lunarInputYear, setLunarInputYear] = useState<number>(2026);
  const [lunarInputMonth, setLunarInputMonth] = useState<number>(1);
  const [lunarInputDay, setLunarInputDay] = useState<number>(1);
  const [lunarInputLeap, setLunarInputLeap] = useState<boolean>(false);
  const [converterError, setConverterError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const selectSolarDate = (next: SolarDate) => {
    setConverterError(null);
    const iso = formatIsoSolarDate(next);
    router.replace(`/phuong-dong/lich-van-nien?d=${iso}&c=s`, { scroll: false });
  };

  const handleStepMonth = (delta: -1 | 1) => {
    let nextYear = activeDate.year;
    let nextMonth = activeDate.month + delta;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    if (nextYear < 1900 || nextYear > 2100) {
      return;
    }
    const maxDay = daysInGregorianMonth(nextYear, nextMonth);
    selectSolarDate({
      year: nextYear,
      month: nextMonth,
      day: Math.min(activeDate.day, maxDay),
    });
  };

  const handleConvertLunarToSolar = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const converted = lunarToSolar({
        year: lunarInputYear,
        month: lunarInputMonth,
        day: lunarInputDay,
        isLeapMonth: lunarInputLeap,
      });
      setConverterError(null);
      selectSolarDate(converted);
    } catch (err) {
      setConverterError(
        err instanceof Error
          ? err.message
          : 'Ngày Âm lịch vừa chọn không tồn tại.'
      );
    }
  };

  const selectedLunar = useMemo(() => solarToLunar(activeDate), [activeDate]);

  // Thứ trong tuần: JDN % 7 == 0 -> Thứ Hai
  const weekdayIndex = ((selectedLunar.jd % 7) + 7) % 7;
  const weekdayName = FULL_WEEKDAY_NAMES[weekdayIndex];

  const auspiciousHours = useMemo(
    () => getAuspiciousHoursForDayChi(selectedLunar.dayPillar.chiIndex),
    [selectedLunar.dayPillar.chiIndex]
  );

  const firstRatHourPillar = useMemo(
    () => hourPillar(selectedLunar.dayPillar.canIndex, 0),
    [selectedLunar.dayPillar.canIndex]
  );

  // Tiết khí quanh ngày đang chọn
  const solarTermsInYear = useMemo(
    () => getSolarTermsForYear(activeDate.year),
    [activeDate.year]
  );

  const nearestSolarTerms = useMemo(() => {
    const noonUtc7Ms =
      Date.UTC(activeDate.year, activeDate.month - 1, activeDate.day, 12, 0, 0) -
      7 * 3600_000;
    let current = solarTermsInYear[0];
    let upcoming = solarTermsInYear[solarTermsInYear.length - 1];
    for (const term of solarTermsInYear) {
      if (term.utcDate.getTime() <= noonUtc7Ms) {
        current = term;
      }
    }
    for (const term of solarTermsInYear) {
      if (term.utcDate.getTime() > noonUtc7Ms) {
        upcoming = term;
        break;
      }
    }
    return { current, upcoming };
  }, [activeDate, solarTermsInYear]);

  // Lưới lịch tháng Dương - Âm
  const monthGrid = useMemo(() => {
    const firstJdn = solarToJdn({
      year: activeDate.year,
      month: activeDate.month,
      day: 1,
    });
    const leadingBlanks = ((firstJdn % 7) + 7) % 7; // 0 = Thứ Hai .. 6 = Chủ Nhật
    const totalDays = daysInGregorianMonth(activeDate.year, activeDate.month);

    const cells: Array<
      | { kind: 'blank'; key: string }
      | {
          kind: 'day';
          key: string;
          solar: SolarDate;
          iso: string;
          lunarDay: number;
          lunarMonth: number;
          isLeapMonth: boolean;
        }
    > = [];

    for (let b = 0; b < leadingBlanks; b += 1) {
      cells.push({ kind: 'blank', key: `blank-${b}` });
    }

    for (let d = 1; d <= totalDays; d += 1) {
      const solar: SolarDate = {
        year: activeDate.year,
        month: activeDate.month,
        day: d,
      };
      const lunar = solarToLunar(solar);
      const iso = formatIsoSolarDate(solar);
      cells.push({
        kind: 'day',
        key: iso,
        solar,
        iso,
        lunarDay: lunar.day,
        lunarMonth: lunar.month,
        isLeapMonth: lunar.isLeapMonth,
      });
    }

    return cells;
  }, [activeDate.month, activeDate.year]);

  const handleCopyShareUrl = async () => {
    if (typeof window === 'undefined') {
      return;
    }
    const shareUrl = `${window.location.origin}/phuong-dong/lich-van-nien?d=${formatIsoSolarDate(activeDate)}&c=s`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu môi trường chặn clipboard
    }
  };

  return (
    <div className="space-y-8">
      {parsedQuery.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded-xl border border-cinnabar-text/35 bg-cinnabar/10 px-4 py-3 text-sm text-moon"
        >
          <strong className="text-cinnabar-text">Thông báo đường dẫn: </strong>
          {parsedQuery.message} Hệ thống đang hiển thị ngày mặc định để bạn tiếp tục tra cứu.
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CỘT TRÁI: Lưới Lịch Tháng & Bộ Đổi Ngày Âm -> Dương */}
        <div className="lg:col-span-7 space-y-6">
          <div className="tcc-panel p-4 sm:p-6 space-y-4">
            {/* Thanh điều hướng tháng */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepMonth(-1)}
                  disabled={activeDate.year === 1900 && activeDate.month === 1}
                  aria-label="Tháng trước"
                  className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-3 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-moon px-2 tabular-figures">
                  Tháng {activeDate.month} · {activeDate.year}
                </h2>
                <button
                  type="button"
                  onClick={() => handleStepMonth(1)}
                  disabled={activeDate.year === 2100 && activeDate.month === 12}
                  aria-label="Tháng sau"
                  className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-3 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  min="1900-01-01"
                  max="2100-12-31"
                  aria-label="Chọn nhanh ngày Dương lịch"
                  value={formatIsoSolarDate(activeDate)}
                  onChange={(e) => {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                      const [y, m, d] = e.target.value
                        .split('-')
                        .map((n) => Number.parseInt(n, 10));
                      if (y >= 1900 && y <= 2100) {
                        selectSolarDate({ year: y, month: m, day: d });
                      }
                    }
                  }}
                  className="tcc-input touch-target w-auto px-3 py-2 text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => selectSolarDate(defaultSolar)}
                  className="tcc-seg-btn tcc-seg-btn-active touch-target px-4 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Hôm nay
                </button>
              </div>
            </div>

            {/* Tiêu đề thứ */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-text-muted border-b border-jade/16 pb-3">
              {WEEKDAY_LABELS.map((wd) => (
                <div key={wd}>{wd}</div>
              ))}
            </div>

            {/* Lưới ngày (tối ưu cho cả màn hình 375 px) */}
            <div className="grid grid-cols-7 gap-2 tabular-figures">
              {monthGrid.map((cell) => {
                if (cell.kind === 'blank') {
                  return <div key={cell.key} className="h-12 sm:h-14" />;
                }
                const isSelected =
                  cell.solar.day === activeDate.day &&
                  cell.solar.month === activeDate.month &&
                  cell.solar.year === activeDate.year;
                const isToday = cell.iso === clientTodayIso;
                const isLunarFirstOrFull =
                  cell.lunarDay === 1 || cell.lunarDay === 15;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => selectSolarDate(cell.solar)}
                    aria-pressed={isSelected}
                    className={`touch-target h-12 sm:h-14 rounded-lg border flex flex-col items-center justify-center leading-tight transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-spirit-gold/75 bg-jade-deep/75 text-moon'
                        : isToday
                          ? 'border-jade/55 bg-surface-raised/85 text-moon'
                          : 'border-jade/12 bg-bg/75 text-moon/92 hover:border-jade/45 hover:bg-surface-raised/60'
                    }`}
                  >
                    <span className="text-sm sm:text-base font-semibold">
                      {cell.solar.day}
                    </span>
                    <span
                      className={`text-[10px] sm:text-[11px] ${
                        isSelected
                          ? 'text-moon/90 font-medium'
                          : isLunarFirstOrFull
                            ? 'text-cinnabar-text font-medium'
                            : 'text-text-muted'
                      }`}
                    >
                      {cell.lunarDay === 1
                        ? `${cell.lunarDay}/${cell.lunarMonth}${cell.isLeapMonth ? '*' : ''}`
                        : cell.lunarDay}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hộp đổi ngày Âm lịch sang Dương lịch */}
          <form
            onSubmit={handleConvertLunarToSolar}
            className="tcc-panel p-5 sm:p-6 space-y-4"
          >
            <h3 className="font-heading text-xl font-bold text-moon">
              Đổi Ngày Âm Lịch Sang Dương Lịch
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <label className="space-y-1.5">
                <span className="tcc-label">Ngày Âm (1–30)</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={lunarInputDay}
                  onChange={(e) =>
                    setLunarInputDay(Number.parseInt(e.target.value, 10) || 1)
                  }
                  className="tcc-input touch-target px-3 py-2"
                />
              </label>

              <label className="space-y-1.5">
                <span className="tcc-label">Tháng Âm (1–12)</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={lunarInputMonth}
                  onChange={(e) =>
                    setLunarInputMonth(Number.parseInt(e.target.value, 10) || 1)
                  }
                  className="tcc-input touch-target px-3 py-2"
                />
              </label>

              <label className="space-y-1.5">
                <span className="tcc-label">Năm Âm</span>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={lunarInputYear}
                  onChange={(e) =>
                    setLunarInputYear(
                      Number.parseInt(e.target.value, 10) || 2026
                    )
                  }
                  className="tcc-input touch-target px-3 py-2"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="touch-target inline-flex items-center gap-2 text-sm text-moon/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lunarInputLeap}
                  onChange={(e) => setLunarInputLeap(e.target.checked)}
                  className="w-4 h-4 accent-[#6fd3c1]"
                />
                <span>Tháng nhuận</span>
              </label>

              <button
                type="submit"
                className="jade-plaque-btn sword-sheen touch-target px-5 py-2 font-heading text-base font-semibold cursor-pointer"
              >
                Đối Chiếu Sang Dương Lịch
              </button>
            </div>

            {converterError ? (
              <p role="alert" className="text-xs text-cinnabar-text">
                {converterError}
              </p>
            ) : null}
          </form>
        </div>

        {/* CỘT PHẢI: Cuộn Trục Chi Tiết Ngày Đang Chọn */}
        <div className="lg:col-span-5">
          <AntiqueScrollCard>
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-jade/18 pb-4">
                <div>
                  <p className="tcc-eyebrow tabular-figures">
                    {weekdayName} · Ngày lịch số {selectedLunar.jd}
                  </p>
                  <h2 className="font-heading text-3xl font-bold text-moon mt-1 tabular-figures">
                    {formatIsoSolarDate(activeDate).split('-').reverse().join('/')}
                  </h2>
                  <p className="text-sm text-text-muted mt-0.5">
                    Âm lịch:{' '}
                    <strong className="text-moon">
                      {formatLunarDate(selectedLunar)}
                    </strong>{' '}
                    ({selectedLunar.monthLength === 30 ? 'Tháng đủ 30 ngày' : 'Tháng thiếu 29 ngày'})
                  </p>
                </div>

                <CinnabarSealStamp
                  label={selectedLunar.yearPillar.chi.toUpperCase()}
                  subLabel="NIÊN LỊCH"
                />
              </div>

              {/* Tứ trụ Can Chi tham chiếu của ngày */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="tcc-subcard p-4">
                  <p className="text-xs text-text-muted">Năm Âm lịch</p>
                  <p className="font-heading text-lg font-bold text-moon mt-1">
                    {selectedLunar.yearPillar.name}
                  </p>
                  <p className="text-xs text-jade/90">
                    {NGU_HANH_LABELS[selectedLunar.yearPillar.canElement]}
                  </p>
                </div>

                <div className="tcc-subcard p-4">
                  <p className="text-xs text-text-muted">Tháng Âm lịch</p>
                  <p className="font-heading text-lg font-bold text-moon mt-1">
                    {selectedLunar.monthPillar.name}
                  </p>
                  <p className="text-xs text-jade/90">
                    {NGU_HANH_LABELS[selectedLunar.monthPillar.canElement]}
                  </p>
                </div>

                <div className="tcc-subcard p-4">
                  <p className="text-xs text-text-muted">Can Chi Ngày</p>
                  <p className="font-heading text-lg font-bold text-moon mt-1">
                    {selectedLunar.dayPillar.name}
                  </p>
                  <p className="text-xs text-jade/90">
                    {NGU_HANH_LABELS[selectedLunar.dayPillar.canElement]}
                  </p>
                </div>

                <div className="tcc-subcard p-4">
                  <p className="text-xs text-text-muted">Khởi Giờ Tý (00:00)</p>
                  <p className="font-heading text-lg font-bold text-moon mt-1">
                    {firstRatHourPillar.name}
                  </p>
                  <p className="text-xs text-jade/90">
                    {NGU_HANH_LABELS[firstRatHourPillar.canElement]}
                  </p>
                </div>
              </div>

              {/* Tiết Khí */}
              <div className="tcc-subcard p-4 space-y-2 text-xs sm:text-sm">
                <p className="tcc-eyebrow">
                  Tiết Khí Trong Năm ({activeDate.year})
                </p>
                <p className="text-moon/92">
                  · Tiết khí đương lệnh:{' '}
                  <strong>{nearestSolarTerms.current.name}</strong> (
                  {nearestSolarTerms.current.longitude}°)
                </p>
                <p className="text-text-muted">
                  · Tiết khí kế tiếp:{' '}
                  <strong className="text-moon">
                    {nearestSolarTerms.upcoming.name}
                  </strong>{' '}
                  (ngày{' '}
                  {nearestSolarTerms.upcoming.utcIso
                    .slice(0, 10)
                    .split('-')
                    .reverse()
                    .join('/')}
                  )
                </p>
              </div>

              {/* 6 Giờ Hoàng Đạo */}
              <div className="space-y-3">
                <p className="tcc-eyebrow">
                  Sáu Khung Giờ Hoàng Đạo Trong Ngày
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {auspiciousHours.map((h) => (
                    <div
                      key={h.chiIndex}
                      className="tcc-subcard px-3 py-2 text-center"
                    >
                      <p className="font-heading text-sm font-bold text-moon">
                        Giờ {h.chiName}
                      </p>
                      <p className="text-xs text-text-muted tabular-figures">{h.range}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-jade/14">
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="tcc-btn-secondary touch-target inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-jade" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4 text-jade" aria-hidden="true" />
                  )}
                  <span>
                    {copied ? 'Đã chép liên kết ngày' : 'Sao chép liên kết ngày'}
                  </span>
                </button>
                <p className="text-[11px] text-text-muted">
                  Nội dung mang tính giải trí, tham khảo.
                </p>
              </div>
            </div>
          </AntiqueScrollCard>
        </div>
      </div>
    </div>
  );
}
