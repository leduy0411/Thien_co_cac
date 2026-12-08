'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, Check, Copy, Trash2 } from 'lucide-react';
import type {
  BirthTime,
  CalendarType,
  ChartWarning,
  LateRatMode,
  NguHanh,
} from '@/lib/engines/types';
import { computeBatTuChart } from '@/lib/engines/bat-tu-engine';
import { formatLunarDate } from '@/lib/engines/lunar-calendar';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  parseBirthSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';
import { ShareCard9x16Button } from '@/components/share/ShareCard9x16';

const BATTU_HISTORY_KEY = 'tcc_battu_history_v1';
const BATTU_HISTORY_EVENT = 'tcc-battu-history-change';

interface SavedBatTuProfile {
  id: string;
  label: string;
  query: string;
  dayMaster: string;
}

let cachedRaw: string | null = null;
let cachedList: readonly SavedBatTuProfile[] = [];

function subscribeHistory(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener(BATTU_HISTORY_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(BATTU_HISTORY_EVENT, cb);
  };
}

function getClientHistory(): readonly SavedBatTuProfile[] {
  if (typeof window === 'undefined') return cachedList;
  try {
    const raw = window.localStorage.getItem(BATTU_HISTORY_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = [];
      return cachedList;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedList = Array.isArray(parsed)
      ? (parsed.slice(0, 10) as SavedBatTuProfile[])
      : [];
    return cachedList;
  } catch {
    return cachedList;
  }
}

function getServerHistory(): readonly SavedBatTuProfile[] {
  return [];
}

function saveHistoryList(items: readonly SavedBatTuProfile[]): void {
  try {
    window.localStorage.setItem(BATTU_HISTORY_KEY, JSON.stringify(items.slice(0, 10)));
    window.dispatchEvent(new Event(BATTU_HISTORY_EVENT));
  } catch {
    // Bỏ qua nếu trình duyệt khóa localStorage
  }
}

const WARNING_MESSAGES: Record<ChartWarning, string> = {
  'unknown-birth-time':
    'Chưa rõ giờ sinh: Trụ Giờ để trống; cân bằng Ngũ Hành chỉ tính trên 6 chữ (Năm – Tháng – Ngày).',
  'near-term-boundary':
    'Ngày/giờ sinh sát hoặc trùng ngày chuyển Tiết Khí (Lập Xuân / 12 Tiết): nếu lệch vài phút, Trụ Năm hoặc Trụ Tháng có thể đổi.',
  'historic-timezone':
    'Giai đoạn 1959–1975 tại Việt Nam từng tồn tại quy ước múi giờ lịch sử khác nhau giữa hai miền; vui lòng đối chiếu lại giờ đồng hồ thực tế.',
  'rat-hour-ambiguous':
    'Sinh trong khung Dạ Tý (23:00–23:59): bạn có thể bật/tắt công tắc Giờ Tý bên dưới để so sánh hai trường phái đổi ngày lúc 23:00 hoặc 24:00.',
  'ambiguous-sign-unknown-time':
    'Hành tinh có thể dịch chuyển qua ranh giới trong ngày khi thiếu giờ sinh.',
};

const ELEMENT_ORDER: readonly NguHanh[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];

const ELEMENT_BAR_COLORS: Record<NguHanh, string> = {
  kim: '#d9cfb4',
  moc: '#3f7f74',
  thuy: '#6fa8dc',
  hoa: '#b3261e',
  tho: '#b08d3c',
};

export function BatTuClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parsedUrl = useMemo(
    () => parseBirthSearchParams(searchParams),
    [searchParams]
  );

  const initialValues = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return {
        dateStr: formatIsoSolarDate(parsedUrl.birthInput.date),
        calendar: parsedUrl.birthInput.calendar ?? 'solar',
        isLeapMonth: Boolean(parsedUrl.birthInput.isLeapMonth),
        unknownTime: parsedUrl.birthInput.time === null,
        hour: parsedUrl.birthInput.time?.hour ?? 10,
        minute: parsedUrl.birthInput.time?.minute ?? 0,
      };
    }
    return {
      dateStr: '2000-02-05',
      calendar: 'solar' as CalendarType,
      isLeapMonth: false,
      unknownTime: false,
      hour: 10,
      minute: 0,
    };
  }, [parsedUrl]);

  const [dateStr, setDateStr] = useState<string>(initialValues.dateStr);
  const [calendar, setCalendar] = useState<CalendarType>(initialValues.calendar);
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(initialValues.isLeapMonth);
  const [unknownTime, setUnknownTime] = useState<boolean>(initialValues.unknownTime);
  const [hour, setHour] = useState<number>(initialValues.hour);
  const [minute, setMinute] = useState<number>(initialValues.minute);
  const [lateRatMode, setLateRatMode] = useState<LateRatMode>('next-day-at-23');
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const history = useSyncExternalStore(
    subscribeHistory,
    getClientHistory,
    getServerHistory
  );

  const activeInput = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return { ...parsedUrl.birthInput, lateRatMode };
    }
    return {
      date: { year: 2000, month: 2, day: 5 },
      calendar: 'solar' as CalendarType,
      isLeapMonth: false,
      time: { hour: 10, minute: 0 },
      tzOffsetMinutes: 420,
      lateRatMode,
    };
  }, [lateRatMode, parsedUrl]);

  const chart = useMemo(() => computeBatTuChart(activeInput), [activeInput]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      setFormError('Vui lòng chọn ngày hợp lệ (YYYY-MM-DD).');
      return;
    }

    const [year, month, day] = dateStr
      .split('-')
      .map((n) => Number.parseInt(n, 10));
    const time: BirthTime | null = unknownTime ? null : { hour, minute };

    try {
      const preview = computeBatTuChart({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        time,
        tzOffsetMinutes: 420,
        lateRatMode,
      });

      setFormError(null);
      const qs = serializeBirthSearchParams({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        time,
        tzOffsetMinutes: 420,
      });

      const profileLabel = `${dateStr} (${calendar === 'lunar' ? 'Âm' : 'Dương'}) · ${
        time
          ? `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`
          : 'Không rõ giờ'
      }`;

      const nextList = [
        {
          id: `${qs}-${Date.now()}`,
          label: profileLabel,
          query: qs,
          dayMaster: preview.dayPillar.name,
        },
        ...history.filter((h) => h.query !== qs),
      ].slice(0, 10);
      saveHistoryList(nextList);

      router.replace(`/phuong-dong/bat-tu?${qs}`, { scroll: false });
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
      tzOffsetMinutes: activeInput.tzOffsetMinutes,
    });
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/chia-se/bat-tu?${qs}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu clipboard bị chặn
    }
  };

  const maxElementValue = Math.max(
    1,
    ...ELEMENT_ORDER.map((el) => chart.elementCount[el])
  );

  const pillarsDisplay = [
    { label: 'Trụ Năm', sub: 'Đổi tại Lập Xuân', pillar: chart.yearPillar },
    { label: 'Trụ Tháng', sub: `Tiết ${chart.activeSolarTerm.name}`, pillar: chart.monthPillar },
    { label: 'Trụ Ngày', sub: 'Nhật Chủ (Bản Thân)', pillar: chart.dayPillar, highlight: true },
    {
      label: 'Trụ Giờ',
      sub: unknownTime || chart.hourPillar === null ? 'Chưa rõ giờ sinh' : 'Theo Can Ngày',
      pillar: chart.hourPillar,
    },
  ];

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-primary bg-accent-primary/15 px-4 py-3 text-sm text-surface-text"
        >
          <strong className="text-accent-text">Tham số đường dẫn không hợp lệ: </strong>
          {parsedUrl.message}
        </div>
      ) : null}

      {/* Biểu mẫu nhập thông tin Bát Tự */}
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
              className="touch-target w-full px-3.5 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs uppercase tracking-wider text-metal font-medium">
              Hệ Lịch
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCalendar('solar');
                  setIsLeapMonth(false);
                }}
                className={`touch-target px-3 py-2 rounded border text-sm font-medium cursor-pointer ${
                  calendar === 'solar'
                    ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Dương lịch
              </button>
              <button
                type="button"
                onClick={() => setCalendar('lunar')}
                className={`touch-target px-3 py-2 rounded border text-sm font-medium cursor-pointer ${
                  calendar === 'lunar'
                    ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Âm lịch
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Giờ (0–23)
              </span>
              <select
                disabled={unknownTime}
                value={hour}
                onChange={(e) => setHour(Number.parseInt(e.target.value, 10))}
                className="touch-target w-full px-2.5 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')} giờ
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Phút (0–59)
              </span>
              <select
                disabled={unknownTime}
                value={minute}
                onChange={(e) => setMinute(Number.parseInt(e.target.value, 10))}
                className="touch-target w-full px-2.5 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
              >
                {Array.from({ length: 60 }, (_, m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')} phút
                  </option>
                ))}
              </select>
            </label>
          </div>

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

        {/* Công tắc Giờ Tý */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-metal/25 pt-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Quy Ước Giờ Dạ Tý (23:00–23:59)
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLateRatMode('next-day-at-23')}
                className={`touch-target px-3 py-1.5 rounded border text-xs font-medium cursor-pointer ${
                  lateRatMode === 'next-day-at-23'
                    ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Đổi ngày lúc 23:00 (Mặc định)
              </button>
              <button
                type="button"
                onClick={() => setLateRatMode('same-day-until-24')}
                className={`touch-target px-3 py-1.5 rounded border text-xs font-medium cursor-pointer ${
                  lateRatMode === 'same-day-until-24'
                    ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Giữ ngày cũ đến 24:00
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="touch-target px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
          >
            Lập Tứ Trụ Bát Tự
          </button>
        </div>

        {formError ? (
          <p role="alert" className="text-xs text-accent-text">
            {formError}
          </p>
        ) : null}
      </form>

      {/* Cảnh báo học thuật / biên thời gian */}
      {chart.warnings.length > 0 ? (
        <div className="rounded border border-metal/50 bg-bg-elevated p-4 space-y-2">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-accent-text font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lưu Ý Mệnh Lý &amp; Thời Gian</span>
          </p>
          <ul className="space-y-1 text-xs sm:text-sm text-surface-text">
            {chart.warnings.map((w) => (
              <li key={w}>· {WARNING_MESSAGES[w]}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* CUỘN TRỤC TỨ TRỤ BÁT TỰ */}
      <AntiqueScrollCard>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/35 pb-4">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-widest text-metal font-medium">
                Dương lịch {formatIsoSolarDate(chart.solarDate)} · Âm lịch{' '}
                {formatLunarDate(chart.lunarDay)} (UTC+7)
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                Tứ Trụ Nhật Chủ {chart.dayPillar.can} ({NGU_HANH_LABELS[chart.dayPillar.canElement]})
              </h2>
              <p className="text-xs sm:text-sm text-text-muted">
                Năm Tiết Khí: <strong className="text-surface-text">{chart.solarTermYear}</strong>{' '}
                · Tiết đang hành lệnh:{' '}
                <strong className="text-surface-text">{chart.activeSolarTerm.name}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded border border-metal/60 bg-bg text-xs sm:text-sm text-surface-text cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-metal" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-metal" aria-hidden="true" />
                )}
                <span>{copied ? 'Đã chép link chia sẻ' : 'Sao chép liên kết'}</span>
              </button>
              <ShareCard9x16Button
                realm="east"
                badge="BÁT TỰ TỨ TRỤ"
                headline={`Nhật Chủ ${chart.dayPillar.name}`}
                subtitle={`${NGU_HANH_LABELS[chart.dayPillar.canElement]} · Tiết ${chart.activeSolarTerm.name}`}
                highlights={[
                  { label: 'Trụ Năm', value: chart.yearPillar.name },
                  { label: 'Trụ Tháng', value: chart.monthPillar.name },
                  { label: 'Trụ Ngày', value: chart.dayPillar.name },
                  {
                    label: 'Trụ Giờ',
                    value: chart.hourPillar ? chart.hourPillar.name : 'Chưa rõ giờ',
                  },
                ]}
                sharePath={`/chia-se/bat-tu?${serializeBirthSearchParams({
                  date: activeInput.date,
                  calendar: activeInput.calendar,
                  isLeapMonth: activeInput.isLeapMonth,
                  time: activeInput.time,
                  tzOffsetMinutes: activeInput.tzOffsetMinutes,
                })}`}
                fileName="bat-tu-tu-tru.png"
              />
              <CinnabarSealStamp label="TỨ TRỤ" subLabel="MỆNH CỤC" />
            </div>
          </div>

          {/* 4 cột Tứ Trụ cuộn trục */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {pillarsDisplay.map((col) => (
              <div
                key={col.label}
                className={`rounded border p-4 text-center space-y-2 ${
                  col.highlight
                    ? 'border-metal bg-bg ring-1 ring-inset ring-metal/40'
                    : 'border-metal/40 bg-bg'
                }`}
              >
                <p className="text-xs uppercase tracking-wider text-metal font-medium">
                  {col.label}
                </p>
                {col.pillar ? (
                  <>
                    <div className="py-2 space-y-1">
                      <p className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                        {col.pillar.can}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {NGU_HANH_LABELS[col.pillar.canElement]}
                      </p>
                    </div>
                    <div className="border-t border-metal/25 pt-2 space-y-1">
                      <p className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                        {col.pillar.chi}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {NGU_HANH_LABELS[col.pillar.chiElement]}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="py-8 text-xs text-text-muted">
                    Chưa có trụ giờ do thiếu giờ sinh
                  </div>
                )}
                <p className="text-[11px] text-metal pt-1 border-t border-metal/20">
                  {col.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Biểu đồ cân bằng 5 hành */}
          <div className="rounded border border-metal/40 bg-bg p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-xl font-bold text-surface-text">
                Cân Bằng Ngũ Hành Trên Tứ Trụ
              </h3>
              <span className="text-xs text-text-muted">
                Tổng {chart.hourPillar ? '8' : '6'} Can Chi hiện hành
              </span>
            </div>

            <div className="space-y-2.5">
              {ELEMENT_ORDER.map((el) => {
                const count = chart.elementCount[el];
                const widthPct = Math.round((count / maxElementValue) * 100);
                return (
                  <div key={el} className="grid grid-cols-12 items-center gap-3 text-xs sm:text-sm">
                    <span className="col-span-3 sm:col-span-2 font-medium text-surface-text">
                      {NGU_HANH_LABELS[el]}
                    </span>
                    <div className="col-span-7 sm:col-span-8 h-4 rounded-sm bg-bg-elevated border border-metal/25 overflow-hidden">
                      <div
                        className="h-full transition-[width] duration-300"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: ELEMENT_BAR_COLORS[el],
                        }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-ritual font-bold text-metal">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-text-muted text-right">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </AntiqueScrollCard>

      {/* Lịch sử localStorage */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Hồ Sơ Bát Tự Đã Tra Cứu
            </h3>
            <p className="text-xs text-text-muted">
              Chỉ lưu trên máy bạn (<code>localStorage</code>).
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
          <p className="text-xs text-text-muted">Chưa có hồ sơ nào được lưu.</p>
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
                    router.replace(`/phuong-dong/bat-tu?${item.query}`, {
                      scroll: false,
                    })
                  }
                  className="touch-target text-left min-w-0 cursor-pointer"
                >
                  <p className="text-sm font-heading font-semibold text-surface-text truncate">
                    Nhật chủ {item.dayMaster}
                  </p>
                  <p className="text-[11px] text-text-muted truncate">{item.label}</p>
                </button>
                <button
                  type="button"
                  aria-label={`Xóa hồ sơ ${item.label}`}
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
