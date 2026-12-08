'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Compass, HeartHandshake, Sparkles } from 'lucide-react';
import type { PlaceEntry, SignCardSlice } from '@/lib/west-data';
import { serializeBirthSearchParams } from '@/lib/params';

type WestTab = 'natal' | 'synastry' | 'pair';

export function WestQuickForm({
  places,
  signs,
}: {
  places: readonly PlaceEntry[];
  signs: readonly SignCardSlice[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<WestTab>('natal');

  // Natal quick
  const [dateStr, setDateStr] = useState<string>('1998-08-15');
  const [timeStr, setTimeStr] = useState<string>('08:30');
  const [unknownTime, setUnknownTime] = useState<boolean>(false);
  const [placeId, setPlaceId] = useState<string>(places[0]?.id ?? 'vn-ha-noi');

  // Pair quick
  const [signA, setSignA] = useState<string>('aries');
  const [signB, setSignB] = useState<string>('leo');

  const handleNatalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
    const [year, month, day] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
    const [hh, mm] = timeStr.split(':').map((n) => Number.parseInt(n, 10));
    const qs = serializeBirthSearchParams({
      date: { year, month, day },
      calendar: 'solar',
      time: unknownTime ? null : { hour: hh || 0, minute: mm || 0 },
      placeId,
    });
    router.push(`/phuong-tay/ban-do-sao?${qs}`);
  };

  const handlePairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sA = signs.find((s) => s.slug === signA);
    const sB = signs.find((s) => s.slug === signB);
    if (!sA || !sB) return;
    const canonical =
      sA.index <= sB.index ? `${sA.slug}-${sB.slug}` : `${sB.slug}-${sA.slug}`;
    router.push(`/phuong-tay/hop-cung/${canonical}`);
  };

  return (
    <div className="rounded border border-metal/55 bg-bg-elevated overflow-hidden">
      <div
        role="tablist"
        aria-label="Nhập nhanh công cụ Phương Tây"
        className="grid grid-cols-3 border-b border-metal/40 bg-bg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'natal'}
          onClick={() => setTab('natal')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            tab === 'natal'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Compass className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Bản Đồ Sao</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'synastry'}
          onClick={() => setTab('synastry')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            tab === 'synastry'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Sparkles className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Hợp Đôi</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pair'}
          onClick={() => setTab('pair')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            tab === 'pair'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <HeartHandshake className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Hợp Cung</span>
        </button>
      </div>

      <div className="p-5 sm:p-6">
        {tab === 'natal' ? (
          <form onSubmit={handleNatalSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Ngày Sinh Dương Lịch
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

              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Giờ Sinh Địa Phương
                </span>
                <input
                  type="time"
                  disabled={unknownTime}
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text disabled:opacity-45"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Nơi Sinh (Tự Tính DST)
                </span>
                <select
                  value={placeId}
                  onChange={(e) => setPlaceId(e.target.value)}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
                >
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="touch-target inline-flex items-center gap-2 text-sm text-surface-text cursor-pointer pb-2">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="w-4 h-4 accent-[#3f7f74]"
                />
                <span>Không rõ giờ sinh</span>
              </label>
            </div>

            <button
              type="submit"
              className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
            >
              <span>Lập Bản Đồ Sao &amp; Big 3</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : null}

        {tab === 'synastry' ? (
          <div className="space-y-4">
            <p className="text-sm text-text-muted leading-relaxed">
              So sánh vị trí hành tinh, góc chiếu hòa hợp – đối lập giữa hai bản đồ sao cá nhân
              (Synastry) với đầy đủ múi giờ lịch sử và vĩ độ nơi sinh.
            </p>
            <button
              type="button"
              onClick={() => router.push('/phuong-tay/hop-doi')}
              className="touch-target inline-flex items-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
            >
              <span>Mở Bàn Đối Chiếu Hợp Đôi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {tab === 'pair' ? (
          <form onSubmit={handlePairSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Cung Thứ Nhất
                </span>
                <select
                  value={signA}
                  onChange={(e) => setSignA(e.target.value)}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
                >
                  {signs.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.nameVi} ({s.nameLatin})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Cung Thứ Hai
                </span>
                <select
                  value={signB}
                  onChange={(e) => setSignB(e.target.value)}
                  className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
                >
                  {signs.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.nameVi} ({s.nameLatin})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
            >
              <span>Xem Tương Hợp Hai Cung</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
