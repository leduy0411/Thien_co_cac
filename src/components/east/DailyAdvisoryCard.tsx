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
    className: 'border-jade/55 bg-jade-deep/35 text-jade',
  },
  'binh-hoa': {
    badge: 'Bình hòa ổn định',
    sealSub: 'BÌNH HÒA',
    className: 'border-jade/30 bg-surface-raised/85 text-moon',
  },
  'can-than-trong': {
    badge: 'Cần thận trọng',
    sealSub: 'THẬN TRỌNG',
    className: 'border-cinnabar-text/45 bg-cinnabar/18 text-cinnabar-text',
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
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-jade/18 pb-6">
          <div className="space-y-2">
            <p className="tcc-eyebrow">
              Ứng Dụng Hành Sự Theo Ngày · Đối Chiếu Riêng Với Lá Số Đang Xem
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-moon">
                Nên Làm &amp; Kiêng Kỵ Ngày Xem
              </h2>
              <span
                className={`px-3 py-1 rounded-full border text-xs font-semibold ${badgeMeta.className}`}
              >
                {badgeMeta.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted">
              Hồ sơ đối chiếu: <strong className="text-moon">{subject.subjectLabel}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label className="flex items-center gap-2 rounded-lg border border-jade/24 bg-bg-deep/90 px-3 py-2 focus-within:border-jade/75 transition-colors">
              <Calendar className="w-4 h-4 text-jade shrink-0" aria-hidden="true" />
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
                className="touch-target bg-transparent text-xs sm:text-sm text-moon font-medium tabular-figures focus:outline-none"
              />
            </label>

            {selectedIsoOverride && selectedIsoOverride !== todayIso ? (
              <button
                type="button"
                onClick={() => setSelectedIsoOverride(null)}
                className="tcc-btn-secondary touch-target px-3 py-2 text-xs text-jade cursor-pointer"
              >
                Về hôm nay
              </button>
            ) : null}

            <CinnabarSealStamp label="NHẬT DỤNG" subLabel={badgeMeta.sealSub} />
          </div>
        </div>

        {/* Tóm tắt thông tin Lịch Pháp của ngày đang xem */}
        <div className="tcc-subcard p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-jade/14 pb-4 tabular-figures">
            <div>
              <span className="text-text-muted block">Ngày Dương / Âm lịch</span>
              <strong className="text-moon font-semibold">
                {formatIsoSolarDate(advisory.solarDate).split('-').reverse().join('/')} · Âm{' '}
                {advisory.lunarDateFormatted}
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Can Chi &amp; Nạp Âm Ngày</span>
              <strong className="text-moon font-semibold">
                {advisory.dayPillar.name} ({advisory.dayNapAmName})
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Thập Nhị Kiến Trừ</span>
              <strong className="text-jade font-semibold">
                {advisory.truc.name}
              </strong>
            </div>
            <div>
              <span className="text-text-muted block">Tương Tác Với Bạn</span>
              <strong className="text-moon font-semibold">
                {advisory.chiRelation.label}
              </strong>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-heading text-lg font-bold text-jade">
              {advisory.harmonyTitle} · {advisory.elementRelationLabel}
            </h3>
            <p className="text-xs sm:text-sm text-moon/92 leading-relaxed">
              {advisory.harmonyRationale}
            </p>
          </div>
        </div>

        {/* Hai cột Dạ Tiên Giới: NÊN LÀM (Ngọc lam) & KIÊNG KỴ (Đỏ chu sa) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cột Nên làm */}
          <div className="rounded-xl border border-jade/28 bg-jade-deep/10 p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-jade/18 pb-3">
              <h3 className="font-heading text-xl font-bold text-jade inline-flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-jade shrink-0" aria-hidden="true" />
                <span>Việc Nên Làm Trong Ngày</span>
              </h3>
              <span className="px-3 py-0.5 rounded-full border border-jade/40 bg-jade-deep/35 text-xs font-semibold text-jade">
                Thuận Khí
              </span>
            </div>

            <ul className="space-y-3 text-sm text-moon/92 leading-relaxed">
              {advisory.shouldDoList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-jade shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột Kiêng kỵ */}
          <div className="rounded-xl border border-cinnabar-text/28 bg-cinnabar/8 p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-cinnabar-text/18 pb-3">
              <h3 className="font-heading text-xl font-bold text-cinnabar-text inline-flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-cinnabar-text shrink-0" aria-hidden="true" />
                <span>Điều Kiêng Kỵ &amp; Cần Tránh</span>
              </h3>
              <span className="px-3 py-0.5 rounded-full border border-cinnabar-text/45 bg-cinnabar/22 text-cinnabar-text text-xs font-semibold">
                Tiết Chế
              </span>
            </div>

            <ul className="space-y-3 text-sm text-moon/92 leading-relaxed">
              {advisory.shouldAvoidList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-cinnabar-text shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mẹo hóa giải & Khung Giờ Hoàng Đạo trợ vận */}
        <div className="tcc-subcard p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-jade/14 pb-3">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-jade inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-jade shrink-0" aria-hidden="true" />
              <span>Mẹo Hóa Giải Nhẹ Nhàng &amp; Điều Hòa Năng Lượng ({advisory.remedy.elementName})</span>
            </h3>
            <span className="text-xs text-text-muted inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-jade" aria-hidden="true" />
              <span>{advisory.remedy.direction}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="rounded-lg border border-jade/14 bg-surface/85 p-4 space-y-1">
              <span className="text-xs uppercase tracking-[0.12em] text-jade/90 font-medium">
                Sắc Phục Trợ Vận
              </span>
              <p className="text-moon/92 leading-relaxed">
                {advisory.remedy.colors}
              </p>
            </div>

            <div className="rounded-lg border border-jade/14 bg-surface/85 p-4 space-y-1">
              <span className="text-xs uppercase tracking-[0.12em] text-jade/90 font-medium">
                Hướng Thuận &amp; Khung Giờ Đẹp
              </span>
              <p className="text-moon/92 leading-relaxed">
                Xuất hành / xoay hướng ngồi về <strong>{advisory.remedy.direction}</strong>. Giờ hợp tuổi:{' '}
                <strong className="tabular-figures">{advisory.remedy.bestHoursText}</strong>.
              </p>
            </div>

            <div className="rounded-lg border border-jade/14 bg-surface/85 p-4 space-y-1">
              <span className="text-xs uppercase tracking-[0.12em] text-jade/90 font-medium">
                Thói Quen Giữ Khí
              </span>
              <p className="text-moon/92 leading-relaxed">
                {advisory.remedy.habit}
              </p>
            </div>
          </div>

          {/* Dải 6 Giờ Hoàng Đạo trong ngày */}
          <div className="space-y-2 pt-1">
            <p className="text-xs text-text-muted">
              Sáu khung Giờ Hoàng Đạo trong ngày {advisory.dayPillar.name} (viền ngọc sáng là giờ không xung tuổi của bạn):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {advisory.auspiciousHours.map((slot) => (
                <div
                  key={slot.chiIndex}
                  className={`rounded-lg border px-3 py-2 text-center transition-colors ${
                    slot.isTopPick
                      ? 'border-jade/55 bg-surface-raised/85'
                      : 'border-jade/14 bg-bg/70 opacity-70'
                  }`}
                >
                  <p className="font-heading text-sm font-bold text-moon">
                    Giờ {slot.chiName}
                  </p>
                  <p className="text-xs text-jade/90">{slot.starName}</p>
                  <p className="text-xs text-text-muted tabular-figures">{slot.range}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AntiqueScrollCard>
  );
}
