'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import type { PlaceEntry } from '@/lib/west-data';

export interface PlaceSelectionValue {
  mode: 'preset' | 'manual' | 'unknown';
  placeId?: string;
  placeName?: string;
  lat?: number;
  lon?: number;
  tz?: string;
  manualTzOffsetMinutes: number;
}

export function PlacePicker({
  places,
  value,
  onChange,
  label = 'Nơi Sinh (Xác Định Múi Giờ DST & Cung Mọc)',
}: {
  places: readonly PlaceEntry[];
  value: PlaceSelectionValue;
  onChange: (next: PlaceSelectionValue) => void;
  label?: string;
}) {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredPlaces = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      return places;
    }
    return places.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
    );
  }, [places, searchTerm]);

  const handlePresetChange = (placeId: string) => {
    const found = places.find((p) => p.id === placeId);
    if (!found) return;
    onChange({
      mode: 'preset',
      placeId: found.id,
      placeName: found.name,
      lat: found.lat,
      lon: found.lon,
      tz: found.tz,
      manualTzOffsetMinutes: value.manualTzOffsetMinutes,
    });
  };

  return (
    <div className="rounded border border-metal/40 bg-bg p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-metal font-medium">
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              const fallback = places[0];
              onChange({
                mode: 'preset',
                placeId: value.placeId ?? fallback?.id,
                placeName: value.placeName ?? fallback?.name,
                lat: value.lat ?? fallback?.lat,
                lon: value.lon ?? fallback?.lon,
                tz: value.tz ?? fallback?.tz,
                manualTzOffsetMinutes: value.manualTzOffsetMinutes,
              });
            }}
            className={`touch-target px-2.5 py-1 rounded border text-xs cursor-pointer ${
              value.mode === 'preset'
                ? 'border-metal bg-accent-primary text-on-accent-primary'
                : 'border-metal/40 bg-bg-elevated text-text-muted'
            }`}
          >
            Chọn thành phố
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                mode: 'manual',
                lat: value.lat ?? 21.0285,
                lon: value.lon ?? 105.8542,
                manualTzOffsetMinutes: value.manualTzOffsetMinutes,
              })
            }
            className={`touch-target px-2.5 py-1 rounded border text-xs cursor-pointer ${
              value.mode === 'manual'
                ? 'border-metal bg-accent-primary text-on-accent-primary'
                : 'border-metal/40 bg-bg-elevated text-text-muted'
            }`}
          >
            Nhập tọa độ tay
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                mode: 'unknown',
                manualTzOffsetMinutes: value.manualTzOffsetMinutes,
              })
            }
            className={`touch-target px-2.5 py-1 rounded border text-xs cursor-pointer ${
              value.mode === 'unknown'
                ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                : 'border-metal/40 bg-bg-elevated text-text-muted'
            }`}
          >
            Không rõ nơi sinh
          </button>
        </div>
      </div>

      {value.mode === 'preset' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] text-text-muted">Tìm nhanh tỉnh/thành hoặc quốc gia</span>
            <div className="relative">
              <Search
                className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Ví dụ: Hà Nội, Tokyo, New York..."
                className="touch-target w-full pl-9 pr-3 py-2 rounded border border-metal/45 bg-bg-elevated text-sm text-surface-text"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] text-text-muted">
              Danh mục địa điểm ({filteredPlaces.length} nơi)
            </span>
            <select
              value={value.placeId ?? ''}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg-elevated text-sm text-surface-text"
            >
              {filteredPlaces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.tz})
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {value.mode === 'manual' ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] text-text-muted">Vĩ độ (-90 đến +90)</span>
            <input
              type="number"
              step="0.0001"
              min={-90}
              max={90}
              value={value.lat ?? 21.0285}
              onChange={(e) =>
                onChange({
                  ...value,
                  lat: Number.parseFloat(e.target.value) || 0,
                })
              }
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg-elevated text-sm text-surface-text"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] text-text-muted">Kinh độ (-180 đến +180)</span>
            <input
              type="number"
              step="0.0001"
              min={-180}
              max={180}
              value={value.lon ?? 105.8542}
              onChange={(e) =>
                onChange({
                  ...value,
                  lon: Number.parseFloat(e.target.value) || 0,
                })
              }
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg-elevated text-sm text-surface-text"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] text-text-muted">Múi giờ (phút, UTC+7 = 420)</span>
            <input
              type="number"
              step={15}
              min={-720}
              max={840}
              value={value.manualTzOffsetMinutes}
              onChange={(e) =>
                onChange({
                  ...value,
                  manualTzOffsetMinutes: Number.parseInt(e.target.value, 10) || 0,
                })
              }
              className="touch-target w-full px-3 py-2 rounded border border-metal/45 bg-bg-elevated text-sm text-surface-text"
            />
          </label>
        </div>
      ) : null}

      {value.mode === 'unknown' ? (
        <p className="text-xs text-text-muted">
          Khi chưa rõ nơi sinh, hệ thống vẫn xác định Cung Mặt Trời &amp; Cung Mặt Trăng nhưng sẽ
          ẩn Cung Mọc (Rising) và 12 Nhà.
        </p>
      ) : null}
    </div>
  );
}
