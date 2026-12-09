'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Coins, Compass, ScrollText } from 'lucide-react';
import type { BirthTime, CalendarType, Gender } from '@/lib/engines/types';
import {
  hexagramCodeParamSchema,
  serializeBirthSearchParams,
} from '@/lib/params';
import { useAudio } from '@/components/audio/AudioProvider';

type QuickTabId = 'tu-vi' | 'bat-tu' | 'gieo-que';

const CANH_GIO_OPTIONS = [
  { hour: 0, label: 'Giờ Tý (00:00–00:59)' },
  { hour: 2, label: 'Giờ Sửu (01:00–02:59)' },
  { hour: 4, label: 'Giờ Dần (03:00–04:59)' },
  { hour: 6, label: 'Giờ Mão (05:00–06:59)' },
  { hour: 8, label: 'Giờ Thìn (07:00–08:59)' },
  { hour: 10, label: 'Giờ Tỵ (09:00–10:59)' },
  { hour: 12, label: 'Giờ Ngọ (11:00–12:59)' },
  { hour: 14, label: 'Giờ Mùi (13:00–14:59)' },
  { hour: 16, label: 'Giờ Thân (15:00–16:59)' },
  { hour: 18, label: 'Giờ Dậu (17:00–18:59)' },
  { hour: 20, label: 'Giờ Tuất (19:00–20:59)' },
  { hour: 22, label: 'Giờ Hợi (21:00–22:59)' },
  { hour: 23, label: 'Giờ Dạ Tý (23:00–23:59)' },
] as const;

export function EastQuickForm() {
  const router = useRouter();
  const { playTabOrPalaceSfx } = useAudio();
  const [activeTab, setActiveTab] = useState<QuickTabId>('tu-vi');

  // Thông tin ngày giờ dùng chung cho Tử Vi & Bát Tự
  const [dateStr, setDateStr] = useState<string>('2000-02-05');
  const [calendar, setCalendar] = useState<CalendarType>('solar');
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(false);
  const [unknownTime, setUnknownTime] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(10);
  const [minute, setMinute] = useState<number>(0);
  const [gender, setGender] = useState<Gender>('nam');

  // Tab 3: Gieo Quẻ Dịch
  const [manualCode, setManualCode] = useState<string>('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const buildBirthQuery = (includeGender: boolean): string | null => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return null;
    }
    const [year, month, day] = dateStr
      .split('-')
      .map((v) => Number.parseInt(v, 10));
    const time: BirthTime | null = unknownTime ? null : { hour, minute };
    return serializeBirthSearchParams({
      date: { year, month, day },
      calendar,
      isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
      time,
      gender: includeGender ? gender : undefined,
      tzOffsetMinutes: 420,
    });
  };

  const handleTuViSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const qs = buildBirthQuery(true);
    router.push(qs ? `/phuong-dong/tu-vi?${qs}` : '/phuong-dong/tu-vi');
  };

  const handleBatTuSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const qs = buildBirthQuery(false);
    router.push(qs ? `/phuong-dong/bat-tu?${qs}` : '/phuong-dong/bat-tu');
  };

  const handleHexagramSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = manualCode.trim();
    if (!trimmed) {
      router.push('/phuong-dong/gieo-que');
      return;
    }
    const check = hexagramCodeParamSchema.safeParse(trimmed);
    if (!check.success) {
      setCodeError(
        check.error.issues[0]?.message ??
          'Mã quẻ cần đúng 6 chữ số, mỗi chữ số từ 6 đến 9.'
      );
      return;
    }
    setCodeError(null);
    router.push(`/phuong-dong/gieo-que?q=${check.data}`);
  };

  return (
    <div className="rounded border border-metal/60 bg-bg-elevated overflow-hidden">
      {/* Thanh 3 Tab: Lập Lá Số Tử Vi | Xem Bát Tự | Gieo Quẻ Dịch */}
      <div
        role="tablist"
        aria-label="Tra cứu nhanh Huyền học Phương Đông"
        className="grid grid-cols-3 border-b border-metal/40 bg-bg"
      >
        <button
          type="button"
          role="tab"
          id="tab-btn-tuvi"
          aria-controls="tab-panel-tuvi"
          aria-selected={activeTab === 'tu-vi'}
          onClick={() => {
            setActiveTab('tu-vi');
            playTabOrPalaceSfx();
          }}
          className={`touch-target px-2 sm:px-4 py-3.5 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'tu-vi'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Compass className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Lập Lá Số Tử Vi</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-battu"
          aria-controls="tab-panel-battu"
          aria-selected={activeTab === 'bat-tu'}
          onClick={() => {
            setActiveTab('bat-tu');
            playTabOrPalaceSfx();
          }}
          className={`touch-target px-2 sm:px-4 py-3.5 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'bat-tu'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <ScrollText className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Xem Bát Tự</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-que"
          aria-controls="tab-panel-que"
          aria-selected={activeTab === 'gieo-que'}
          onClick={() => {
            setActiveTab('gieo-que');
            playTabOrPalaceSfx();
          }}
          className={`touch-target px-2 sm:px-4 py-3.5 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'gieo-que'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Coins className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Gieo Quẻ Dịch</span>
        </button>
      </div>

      {/* Nội dung từng Tab */}
      <div className="p-5 sm:p-6">
        {activeTab === 'tu-vi' ? (
          <form
            id="tab-panel-tuvi"
            role="tabpanel"
            aria-labelledby="tab-btn-tuvi"
            onSubmit={handleTuViSubmit}
            className="space-y-4"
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
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm"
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
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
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
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                      calendar === 'lunar'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Âm lịch
                  </button>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Canh Giờ Sinh
                </span>
                <select
                  disabled={unknownTime}
                  value={
                    hour === 23
                      ? 23
                      : CANH_GIO_OPTIONS.find(
                          (opt) =>
                            opt.hour !== 23 &&
                            opt.hour === Math.floor(((hour + 1) % 24) / 2) * 2
                        )?.hour ?? 10
                  }
                  onChange={(e) => {
                    setHour(Number.parseInt(e.target.value, 10));
                    setMinute(0);
                  }}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
                >
                  {CANH_GIO_OPTIONS.map((opt) => (
                    <option key={opt.hour} value={opt.hour}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs uppercase tracking-wider text-metal font-medium">
                  Giới Tính
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('nam')}
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                      gender === 'nam'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Nam mệnh
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('nu')}
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                      gender === 'nu'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Nữ mệnh
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4">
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

              <button
                type="submit"
                className="sword-sheen touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-gold-muted bg-cinnabar text-on-accent-primary font-heading text-base font-semibold cursor-pointer"
              >
                <span>An 12 Cung Thiên Bàn Tử Vi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}

        {activeTab === 'bat-tu' ? (
          <form
            id="tab-panel-battu"
            role="tabpanel"
            aria-labelledby="tab-btn-battu"
            onSubmit={handleBatTuSubmit}
            className="space-y-4"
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
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm"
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
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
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
                    className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                      calendar === 'lunar'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Âm lịch
                  </button>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Giờ Sinh (0–23)
                </span>
                <select
                  disabled={unknownTime}
                  value={hour}
                  onChange={(e) => setHour(Number.parseInt(e.target.value, 10))}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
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
                  Phút Sinh (0–59)
                </span>
                <select
                  disabled={unknownTime}
                  value={minute}
                  onChange={(e) => setMinute(Number.parseInt(e.target.value, 10))}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
                >
                  {Array.from({ length: 60 }, (_, m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')} phút
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4">
                <label className="touch-target inline-flex items-center gap-2 text-sm text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unknownTime}
                    onChange={(e) => setUnknownTime(e.target.checked)}
                    className="w-4 h-4 accent-[#c0392b]"
                  />
                  <span>Không rõ giờ sinh (tính 6 chữ)</span>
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

              <button
                type="submit"
                className="sword-sheen touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-gold-muted bg-cinnabar text-on-accent-primary font-heading text-base font-semibold cursor-pointer"
              >
                <span>Lập Tứ Trụ &amp; Cân Bằng Ngũ Hành</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}

        {activeTab === 'gieo-que' ? (
          <form
            id="tab-panel-que"
            role="tabpanel"
            aria-labelledby="tab-btn-que"
            onSubmit={handleHexagramSubmit}
            className="space-y-4"
          >
            <p className="text-sm text-text-muted leading-relaxed">
              Bước vào bàn gieo ba đồng tiền cổ lỗ vuông để lập Quẻ Chủ,
              Quẻ Hỗ, Quẻ Biến — hoặc nhập mã 6 hào (mỗi hào từ 6 đến 9, hào 1
              đứng đầu) nếu bạn đã tự gieo xu.
            </p>

            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Mã 6 Hào Có Sẵn (Tùy Chọn · Ví Dụ 787878)
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Để trống để mở bàn gieo ba đồng tiền mới"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value);
                  if (codeError) {
                    setCodeError(null);
                  }
                }}
                className="touch-target w-full px-3.5 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm font-ritual tracking-widest"
              />
            </label>

            {codeError ? (
              <p role="alert" className="text-xs text-accent-text">
                {codeError}
              </p>
            ) : null}

            <div className="flex flex-wrap justify-end gap-3 pt-1">
              <button
                type="submit"
                className="sword-sheen touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-gold-muted bg-cinnabar text-on-accent-primary font-heading text-base font-semibold cursor-pointer"
              >
                <span>
                  {manualCode.trim()
                    ? 'Luận Giải Mã Quẻ Đã Nhập'
                    : 'Mở Bàn Gieo Ba Đồng Tiền Cổ'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
