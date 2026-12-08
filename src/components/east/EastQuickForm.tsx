'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Coins, Users } from 'lucide-react';
import type { ZodiacCardSlice } from '@/lib/east-data';
import { hexagramCodeParamSchema } from '@/lib/params';

type QuickTabId = 'lich' | 'gieo-que' | 'hop-tuoi';

export function EastQuickForm({
  zodiacSlices,
}: {
  zodiacSlices: readonly ZodiacCardSlice[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<QuickTabId>('lich');

  // Tab 1: Lịch Vạn Niên
  const [dateStr, setDateStr] = useState<string>('2026-02-17');
  const [calType, setCalType] = useState<'s' | 'l'>('s');
  const [isLeap, setIsLeap] = useState<boolean>(false);

  // Tab 2: Gieo Quẻ Kinh Dịch
  const [manualCode, setManualCode] = useState<string>('');
  const [codeError, setCodeError] = useState<string | null>(null);

  // Tab 3: Hợp Tuổi
  const [slugA, setSlugA] = useState<string>(zodiacSlices[0]?.slug ?? 'ty');
  const [slugB, setSlugB] = useState<string>(zodiacSlices[4]?.slug ?? 'thin');

  const handleLichSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const sp = new URLSearchParams();
    sp.set('d', dateStr);
    sp.set('c', calType);
    if (calType === 'l' && isLeap) {
      sp.set('lp', '1');
    }
    router.push(`/phuong-dong/lich-van-nien?${sp.toString()}`);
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

  const handleHopTuoiSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const zA = zodiacSlices.find((z) => z.slug === slugA);
    const zB = zodiacSlices.find((z) => z.slug === slugB);
    if (!zA || !zB) {
      return;
    }
    const canonical =
      zA.chiIndex <= zB.chiIndex
        ? `${zA.slug}-${zB.slug}`
        : `${zB.slug}-${zA.slug}`;
    router.push(`/phuong-dong/hop-tuoi/${canonical}`);
  };

  return (
    <div className="rounded border border-metal/55 bg-bg-elevated overflow-hidden">
      {/* Thanh 3 Tab */}
      <div
        role="tablist"
        aria-label="Nhập nhanh công cụ Phương Đông"
        className="grid grid-cols-3 border-b border-metal/40 bg-bg"
      >
        <button
          type="button"
          role="tab"
          id="tab-btn-lich"
          aria-controls="tab-panel-lich"
          aria-selected={activeTab === 'lich'}
          onClick={() => setActiveTab('lich')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'lich'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Calendar className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Lịch Vạn Niên</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-que"
          aria-controls="tab-panel-que"
          aria-selected={activeTab === 'gieo-que'}
          onClick={() => setActiveTab('gieo-que')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'gieo-que'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Coins className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Xin Quẻ Dịch</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-hop"
          aria-controls="tab-panel-hop"
          aria-selected={activeTab === 'hop-tuoi'}
          onClick={() => setActiveTab('hop-tuoi')}
          className={`touch-target px-2 sm:px-4 py-3 text-xs sm:text-sm font-heading font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'hop-tuoi'
              ? 'border-metal bg-bg-elevated text-surface-text'
              : 'border-transparent text-text-muted hover:text-surface-text'
          }`}
        >
          <Users className="w-4 h-4 text-metal shrink-0" aria-hidden="true" />
          <span>Hợp Tuổi</span>
        </button>
      </div>

      {/* Nội dung từng Tab */}
      <div className="p-5 sm:p-6">
        {activeTab === 'lich' ? (
          <form
            id="tab-panel-lich"
            role="tabpanel"
            aria-labelledby="tab-btn-lich"
            onSubmit={handleLichSubmit}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Chọn Ngày (1900–2100)
                </span>
                <input
                  type="date"
                  min="1900-01-01"
                  max="2100-12-31"
                  required
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="touch-target w-full px-3.5 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm"
                />
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs uppercase tracking-wider text-metal font-medium">
                  Hệ Lịch Đầu Vào
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalType('s');
                      setIsLeap(false);
                    }}
                    className={`touch-target px-3 py-2 rounded border text-sm font-medium cursor-pointer ${
                      calType === 's'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Dương lịch
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalType('l')}
                    className={`touch-target px-3 py-2 rounded border text-sm font-medium cursor-pointer ${
                      calType === 'l'
                        ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                        : 'border-metal/40 bg-bg text-text-muted'
                    }`}
                  >
                    Âm lịch
                  </button>
                </div>
              </div>
            </div>

            {calType === 'l' ? (
              <label className="touch-target inline-flex items-center gap-2.5 text-sm text-surface-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLeap}
                  onChange={(e) => setIsLeap(e.target.checked)}
                  className="w-4 h-4 accent-[#b3261e]"
                />
                <span>Tháng Âm lịch này là tháng nhuận</span>
              </label>
            ) : null}

            <div className="pt-1">
              <button
                type="submit"
                className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
              >
                <span>Tra Cứu Ngày &amp; Giờ Hoàng Đạo</span>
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
              Bước vào bàn gieo ba đồng tiền cổ lỗ vuông để tự tay gieo từng hào, hoặc nhập mã 6 chữ
              số (từ <code>6</code> đến <code>9</code>, hào 1 đứng đầu) nếu bạn đã gieo xu ngoài đời thực.
            </p>

            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Mã 6 Hào Có Sẵn (Tùy Chọn · Ví Dụ 787878)
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Để trống nếu muốn gieo đồng tiền mới"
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

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="submit"
                className="touch-target inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
              >
                <span>
                  {manualCode.trim() ? 'Luận Giải Mã Quẻ Đã Nhập' : 'Mở Bàn Gieo Ba Đồng Tiền Cổ'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}

        {activeTab === 'hop-tuoi' ? (
          <form
            id="tab-panel-hop"
            role="tabpanel"
            aria-labelledby="tab-btn-hop"
            onSubmit={handleHopTuoiSubmit}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Tuổi Thứ Nhất
                </span>
                <select
                  value={slugA}
                  onChange={(e) => setSlugA(e.target.value)}
                  className="touch-target w-full px-3.5 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm"
                >
                  {zodiacSlices.map((z) => (
                    <option key={z.slug} value={z.slug}>
                      Tuổi {z.chiName} ({z.animalName})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs uppercase tracking-wider text-metal font-medium">
                  Tuổi Thứ Hai
                </span>
                <select
                  value={slugB}
                  onChange={(e) => setSlugB(e.target.value)}
                  className="touch-target w-full px-3.5 py-2 rounded border border-metal/50 bg-bg text-surface-text text-sm"
                >
                  {zodiacSlices.map((z) => (
                    <option key={z.slug} value={z.slug}>
                      Tuổi {z.chiName} ({z.animalName})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
              >
                <span>Đối Chiếu Tam Hợp · Lục Hợp · Ngũ Hành</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
