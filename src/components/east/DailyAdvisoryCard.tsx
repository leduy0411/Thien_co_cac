'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { Calendar, CheckCircle2, Compass, ShieldAlert, Sparkles } from 'lucide-react';
import type { SolarDate } from '@/lib/engines/types';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  type DailyAdvisorySubject,
  computeDailyAdvisory,
  getVietnamTodaySolarDate,
} from '@/lib/engines/daily-advisory';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
} from '@/components/east/EastScrollPrimitives';

function subscribeNoop(): () => void {
  return () => {};
}

function getClientTodayIso(): string {
  return formatIsoSolarDate(getVietnamTodaySolarDate());
}

function getServerFallbackIso(): string {
  return '2026-02-17';
}

const HARMONY_BADGE_STYLE = {
  'rat-thuan': {
    badge: 'Rất thuận lợi',
    sealSub: 'ĐẠI THUẬN',
    className: 'border-[#8fc1a9] bg-[#8fc1a9]/15 text-[#b8e2cd]',
  },
  'binh-hoa': {
    badge: 'Bình hòa ổn định',
    sealSub: 'BÌNH HÒA',
    className: 'border-metal bg-metal/15 text-surface-text',
  },
  'can-than-trong': {
    badge: 'Cần thận trọng',
    sealSub: 'THẬN TRỌNG',
    className: 'border-accent-primary bg-accent-primary/20 text-accent-text',
  },
} as const;

export function DailyAdvisoryCard({
  subject,
}: {
  subject: DailyAdvisorySubject;
}) {
  const todayIso = useSyncExternalStore(
    subscribeNoop,
    getClientTodayIso,
    getServerFallbackIso
  );

  const [selectedIsoOverride, setSelectedIsoOverride] = useState<string | null>(
    null
  );
  const activeIso = selectedIsoOverride ?? todayIso;

  const targetSolarDate: SolarDate = useMemo(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(activeIso)) {
      const [y, m, d] = activeIso.split('-').map((n) => Number.parseInt(n, 10));
      if (y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return { year: y, month: m, day: d };
      }
    }
    return getVietnamTodaySolarDate();
  }, [activeIso]);

  const advisory = useMemo(() => {
    try {
      return computeDailyAdvisory(targetSolarDate, subject);
    } catch {
      return computeDailyAdvisory({ year: 2026, month: 2, day: 17 }, subject);
    }
  }, [subject, targetSolarDate]);

  const badgeMeta = HARMONY_BADGE_STYLE[advisory.harmonyLevel];

  return (
    <AntiqueScrollCard>
      <section
        aria-label="Chỉ dẫn việc nên làm và kiêng kỵ theo ngày xem"
        className="space-y-6"
      >
        {/* Đầu thẻ: Tiêu đề + Ô chọn ngày xem ở góc trên */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-metal/35 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-metal font-medium">
              Ứng Dụng Hành Sự Theo Ngày · Đối Chiếu Riêng Với Lá Số Đang Xem
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                Nên Làm &amp; Kiêng Kỵ Ngày Xem
              </h2>
              <span
                className={`px-3 py-1 rounded border text-xs font-semibold ${badgeMeta.className}`}
              >
                {badgeMeta.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted">
              Hồ sơ đối chiếu: <strong className="text-surface-text">{subject.subjectLabel}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label className="flex items-center gap-2 rounded border border-metal/55 bg-bg px-3 py-1.5">
              <Calendar className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
              <span className="text-xs text-text-muted whitespace-nowrap">
                Chọn ngày xem:
              </span>
              <input
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                aria-label="Chọn ngày để xem việc nên làm và kiêng kỵ"
                value={activeIso}
                onChange={(e) => setSelectedIsoOverride(e.target.value)}
                className="touch-target bg-transparent text-xs sm:text-sm text-surface-text font-medium focus:outline-none"
              />
            </label>

            {selectedIsoOverride && selectedIsoOverride !== todayIso ? (
              <button
                type="button"
                onClick={() => setSelectedIsoOverride(null)}
                className="touch-target px-3 py-1.5 rounded border border-metal/45 bg-bg text-xs text-metal hover:border-metal cursor-pointer"
              >
                Về hôm nay
              </button>
            ) : null}

            <CinnabarSealStamp label="NHẬT DỤNG" subLabel={badgeMeta.sealSub} />
          </div>
        </div>

        {/* Tóm tắt thông tin Lịch Pháp của ngày đang xem */}
        <div className="rounded border border-metal/40 bg-bg p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-metal/20 pb-3">
            <div>
              <span className="text-text-muted block">Ngày Dương / Âm lịch</span>
              <strong className="text-surface-text font-semibold">
                {formatIsoSolarDate(advisory.solarDate).split('-').reverse().join('/')} · Âm{' '}
                {advisory.lunarDateFormatted}
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Can Chi &amp; Nạp Âm Ngày</span>
              <strong className="text-surface-text font-semibold">
                {advisory.dayPillar.name} ({advisory.dayNapAmName})
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Thập Nhị Kiến Trừ</span>
              <strong className="text-metal font-semibold">
                {advisory.truc.name}
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Tương Tác Với Bạn</span>
              <strong className="text-surface-text font-semibold">
                {advisory.chiRelation.label}
              </strong>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-heading text-lg font-bold text-metal">
              {advisory.harmonyTitle} · {advisory.elementRelationLabel}
            </h3>
            <p className="text-xs sm:text-sm text-surface-text leading-relaxed">
              {advisory.harmonyRationale}
            </p>
          </div>
        </div>

        {/* Hai cột Cổ phong: NÊN LÀM (Ngọc / Vàng đồng) & KIÊNG KỴ (Đỏ chu sa) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cột Nên làm */}
          <div className="rounded border border-[#8fc1a9]/55 bg-bg p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#8fc1a9]/25 pb-2.5">
              <h3 className="font-heading text-xl font-bold text-[#b8e2cd] inline-flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#8fc1a9] shrink-0" aria-hidden="true" />
                <span>Việc Nên Làm Trong Ngày</span>
              </h3>
              <span className="px-2 py-0.5 rounded-xs border border-metal/60 bg-metal/15 text-[11px] font-semibold text-metal">
                Thuận Khí
              </span>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-surface-text leading-relaxed">
              {advisory.shouldDoList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#8fc1a9] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột Kiêng kỵ */}
          <div className="rounded border border-accent-primary/75 bg-bg p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-accent-primary/30 pb-2.5">
              <h3 className="font-heading text-xl font-bold text-accent-text inline-flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-accent-text shrink-0" aria-hidden="true" />
                <span>Điều Kiêng Kỵ &amp; Cần Tránh</span>
              </h3>
              <span className="px-2 py-0.5 rounded-xs bg-accent-primary text-on-accent-primary text-[11px] font-semibold">
                Tiết Chế
              </span>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-surface-text leading-relaxed">
              {advisory.shouldAvoidList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent-text shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mẹo hóa giải & Khung Giờ Hoàng Đạo trợ vận */}
        <div className="rounded border border-metal/45 bg-bg p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-metal/25 pb-2.5">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-metal inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
              <span>Mẹo Hóa Giải Nhẹ Nhàng &amp; Điều Hòa Năng Lượng ({advisory.remedy.elementName})</span>
            </h3>
            <span className="text-xs text-text-muted inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-metal" aria-hidden="true" />
              <span>{advisory.remedy.direction}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="rounded border border-metal/25 bg-bg-elevated p-3 space-y-1">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Sắc Phục Trợ Vận
              </span>
              <p className="text-surface-text leading-relaxed">
                {advisory.remedy.colors}
              </p>
            </div>

            <div className="rounded border border-metal/25 bg-bg-elevated p-3 space-y-1">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Hướng Thuận &amp; Khung Giờ Đẹp
              </span>
              <p className="text-surface-text leading-relaxed">
                Xuất hành / xoay hướng ngồi về <strong>{advisory.remedy.direction}</strong>. Giờ hợp tuổi:{' '}
                <strong>{advisory.remedy.bestHoursText}</strong>.
              </p>
            </div>

            <div className="rounded border border-metal/25 bg-bg-elevated p-3 space-y-1">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Thói Quen Giữ Khí
              </span>
              <p className="text-surface-text leading-relaxed">
                {advisory.remedy.habit}
              </p>
            </div>
          </div>

          {/* Dải 6 Giờ Hoàng Đạo trong ngày */}
          <div className="space-y-1.5 pt-1">
            <p className="text-xs text-text-muted">
              Sáu khung Giờ Hoàng Đạo trong ngày {advisory.dayPillar.name} (viền đồng sáng là giờ không xung tuổi của bạn):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {advisory.auspiciousHours.map((slot) => (
                <div
                  key={slot.chiIndex}
                  className={`rounded border px-2.5 py-2 text-center ${
                    slot.isTopPick
                      ? 'border-metal/70 bg-bg-elevated'
                      : 'border-metal/25 bg-bg opacity-70'
                  }`}
                >
                  <p className="font-heading text-sm font-bold text-surface-text">
                    Giờ {slot.chiName}
                  </p>
                  <p className="text-[11px] text-metal">{slot.starName}</p>
                  <p className="text-[11px] text-text-muted">{slot.range}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AntiqueScrollCard>
  );
}
