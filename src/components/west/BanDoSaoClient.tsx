'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, Check, Copy, Trash2 } from 'lucide-react';
import type {
  BirthTime,
  ChartWarning,
  HouseSystem,
  PlaceInput,
} from '@/lib/engines/types';
import {
  PLANET_NAMES_VI,
  ZODIAC_SIGN_NAMES_VI,
  computeAstroChart,
} from '@/lib/engines/astrology-engine';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  parseBirthSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';
import type { PlaceEntry } from '@/lib/west-data';
import { PlanetGlyphSvg, SignGlyphSvg } from '@/components/west/AstroGlyphs';
import { NatalChartSvg } from '@/components/west/NatalChartSvg';
import {
  PlacePicker,
  type PlaceSelectionValue,
} from '@/components/west/PlacePicker';
import {
  FoldedMapCard,
  WaxSealStamp,
} from '@/components/west/WestChartPrimitives';
import { ShareCard9x16Button } from '@/components/share/ShareCard9x16';

const NATAL_HISTORY_KEY = 'tcc_natal_history_v1';
const NATAL_HISTORY_EVENT = 'tcc-natal-history-change';

interface SavedNatalProfile {
  id: string;
  label: string;
  query: string;
  bigSummary: string;
}

let cachedRaw: string | null = null;
let cachedList: readonly SavedNatalProfile[] = [];

function subscribeHistory(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener(NATAL_HISTORY_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(NATAL_HISTORY_EVENT, cb);
  };
}

function getClientHistory(): readonly SavedNatalProfile[] {
  if (typeof window === 'undefined') return cachedList;
  try {
    const raw = window.localStorage.getItem(NATAL_HISTORY_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = [];
      return cachedList;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedList = Array.isArray(parsed)
      ? (parsed.slice(0, 10) as SavedNatalProfile[])
      : [];
    return cachedList;
  } catch {
    return cachedList;
  }
}

function getServerHistory(): readonly SavedNatalProfile[] {
  return [];
}

function saveHistoryList(items: readonly SavedNatalProfile[]): void {
  try {
    window.localStorage.setItem(NATAL_HISTORY_KEY, JSON.stringify(items.slice(0, 10)));
    window.dispatchEvent(new Event(NATAL_HISTORY_EVENT));
  } catch {
    // Bỏ qua
  }
}

const ASPECT_LABELS = {
  conjunction: 'Trùng Tụ (0°)',
  sextile: 'Lục Hợp (60°)',
  square: 'Vuông Góc (90°)',
  trine: 'Tam Hợp (120°)',
  opposition: 'Đối Xung (180°)',
} as const;

const WARNING_MESSAGES: Record<ChartWarning, string> = {
  'unknown-birth-time':
    'Thiếu giờ sinh: hệ thống chỉ hiển thị Mặt Trời và Mặt Trăng, ẩn Cung Mọc (Rising) và 12 Nhà.',
  'near-term-boundary': 'Ngày sinh sát điểm phân mùa.',
  'historic-timezone':
    'Giai đoạn 1959–1975 tại Việt Nam có sự khác biệt múi giờ lịch sử; vui lòng kiểm tra lại giờ sinh.',
  'rat-hour-ambiguous': 'Giờ sinh sát nửa đêm.',
  'ambiguous-sign-unknown-time':
    'Do chưa rõ giờ sinh, một số thiên thể có thể đổi cung giữa 00:00 và 23:59 giờ địa phương (được đánh dấu "có thể là A hoặc B").',
};

export function BanDoSaoClient({ places }: { places: readonly PlaceEntry[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parsedUrl = useMemo(
    () => parseBirthSearchParams(searchParams),
    [searchParams]
  );

  const defaultPlace = places[0];

  const initial = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      const matchedPlace = places.find((p) => p.id === parsedUrl.params.p);
      return {
        dateStr: formatIsoSolarDate(parsedUrl.resolvedSolarDate),
        unknownTime: parsedUrl.birthInput.time === null,
        hour: parsedUrl.birthInput.time?.hour ?? 8,
        minute: parsedUrl.birthInput.time?.minute ?? 30,
        placeSel: matchedPlace
          ? {
              mode: 'preset' as const,
              placeId: matchedPlace.id,
              placeName: matchedPlace.name,
              lat: matchedPlace.lat,
              lon: matchedPlace.lon,
              tz: matchedPlace.tz,
              manualTzOffsetMinutes: parsedUrl.birthInput.tzOffsetMinutes ?? 420,
            }
          : parsedUrl.params.p === 'unknown'
            ? {
                mode: 'unknown' as const,
                manualTzOffsetMinutes: parsedUrl.birthInput.tzOffsetMinutes ?? 420,
              }
            : {
                mode: 'preset' as const,
                placeId: defaultPlace.id,
                placeName: defaultPlace.name,
                lat: defaultPlace.lat,
                lon: defaultPlace.lon,
                tz: defaultPlace.tz,
                manualTzOffsetMinutes: 420,
              },
      };
    }

    return {
      dateStr: '1998-08-15',
      unknownTime: false,
      hour: 8,
      minute: 30,
      placeSel: {
        mode: 'preset' as const,
        placeId: defaultPlace.id,
        placeName: defaultPlace.name,
        lat: defaultPlace.lat,
        lon: defaultPlace.lon,
        tz: defaultPlace.tz,
        manualTzOffsetMinutes: 420,
      },
    };
  }, [defaultPlace, parsedUrl, places]);

  const [dateStr, setDateStr] = useState<string>(initial.dateStr);
  const [unknownTime, setUnknownTime] = useState<boolean>(initial.unknownTime);
  const [hour, setHour] = useState<number>(initial.hour);
  const [minute, setMinute] = useState<number>(initial.minute);
  const [houseSystem, setHouseSystem] = useState<HouseSystem>('whole-sign');
  const [placeSel, setPlaceSel] = useState<PlaceSelectionValue>(initial.placeSel);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const history = useSyncExternalStore(
    subscribeHistory,
    getClientHistory,
    getServerHistory
  );

  const activePlaceInput: PlaceInput | null = useMemo(() => {
    if (placeSel.mode === 'unknown') {
      return null;
    }
    if (
      placeSel.lat !== undefined &&
      placeSel.lon !== undefined &&
      Number.isFinite(placeSel.lat) &&
      Number.isFinite(placeSel.lon)
    ) {
      return {
        id: placeSel.placeId,
        name: placeSel.placeName,
        lat: placeSel.lat,
        lon: placeSel.lon,
        tz: placeSel.mode === 'preset' ? placeSel.tz : undefined,
      };
    }
    return null;
  }, [placeSel]);

  const activeBirthInput = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return {
        ...parsedUrl.birthInput,
        date: parsedUrl.resolvedSolarDate,
        calendar: 'solar' as const,
        place: activePlaceInput,
        tzOffsetMinutes: placeSel.manualTzOffsetMinutes,
      };
    }
    return {
      date: { year: 1998, month: 8, day: 15 },
      calendar: 'solar' as const,
      time: { hour: 8, minute: 30 },
      place: activePlaceInput,
      tzOffsetMinutes: placeSel.manualTzOffsetMinutes,
    };
  }, [activePlaceInput, parsedUrl, placeSel.manualTzOffsetMinutes]);

  const chart = useMemo(
    () => computeAstroChart(activeBirthInput, { houseSystem }),
    [activeBirthInput, houseSystem]
  );

  const isMissingTimeOrPlace =
    activeBirthInput.time === null || activePlaceInput === null;

  const sunPlacement = chart.planets.find((p) => p.id === 'sun')!;
  const moonPlacement = chart.planets.find((p) => p.id === 'moon')!;

  const visiblePlanetsInUi = isMissingTimeOrPlace
    ? chart.planets.filter((p) => p.id === 'sun' || p.id === 'moon')
    : chart.planets;

  const ambiguousOtherPlanets = isMissingTimeOrPlace
    ? chart.planets.filter(
        (p) => p.id !== 'sun' && p.id !== 'moon' && Boolean(p.possibleSigns)
      )
    : [];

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
      const preview = computeAstroChart(
        {
          date: { year, month, day },
          calendar: 'solar',
          time,
          place: activePlaceInput,
          tzOffsetMinutes: placeSel.manualTzOffsetMinutes,
        },
        { houseSystem }
      );

      setFormError(null);
      const qs = serializeBirthSearchParams({
        date: { year, month, day },
        calendar: 'solar',
        time,
        tzOffsetMinutes:
          placeSel.mode === 'manual' ? placeSel.manualTzOffsetMinutes : undefined,
        placeId:
          placeSel.mode === 'preset'
            ? placeSel.placeId
            : placeSel.mode === 'unknown'
              ? 'unknown'
              : undefined,
      });

      const sun = preview.planets.find((p) => p.id === 'sun')!;
      const moon = preview.planets.find((p) => p.id === 'moon')!;
      const summary = `${ZODIAC_SIGN_NAMES_VI[sun.sign]} / ${ZODIAC_SIGN_NAMES_VI[moon.sign]}`;
      const label = `${dateStr} · ${
        time
          ? `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`
          : 'Không rõ giờ'
      }${placeSel.placeName ? ` · ${placeSel.placeName}` : ''}`;

      saveHistoryList([
        {
          id: `${qs}-${Date.now()}`,
          label,
          query: qs,
          bigSummary: summary,
        },
        ...history.filter((h) => h.query !== qs),
      ]);

      router.replace(`/phuong-tay/ban-do-sao?${qs}`, { scroll: false });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Thông tin ngày sinh không hợp lệ (chỉ hỗ trợ 1900–2100).'
      );
    }
  };

  const handleCopyShare = async () => {
    if (typeof window === 'undefined') return;
    const qs = serializeBirthSearchParams({
      date: activeBirthInput.date,
      calendar: 'solar',
      time: activeBirthInput.time,
      placeId: placeSel.mode === 'preset' ? placeSel.placeId : undefined,
    });
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/chia-se/ban-do-sao?${qs}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua
    }
  };

  const formatOffsetHours = (minutes: number): string => {
    const sign = minutes >= 0 ? '+' : '-';
    const abs = Math.abs(minutes);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return `UTC${sign}${h}${m > 0 ? `:${String(m).padStart(2, '0')}` : ''}`;
  };

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-secondary bg-accent-secondary/20 px-4 py-3 text-sm text-surface-text"
        >
          <strong>Tham số URL chưa hợp lệ: </strong>
          {parsedUrl.message}
        </div>
      ) : null}

      {/* Biểu mẫu Bản Đồ Sao */}
      <form
        onSubmit={handleSubmit}
        className="rounded border border-metal/50 bg-bg-elevated p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Giờ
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
                Phút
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

          <div className="space-y-1.5">
            <span className="block text-xs uppercase tracking-wider text-metal font-medium">
              Hệ Chia 12 Nhà
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHouseSystem('whole-sign')}
                className={`touch-target px-2.5 py-2 rounded border text-xs font-medium cursor-pointer ${
                  houseSystem === 'whole-sign'
                    ? 'border-metal bg-accent-primary text-on-accent-primary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Whole Sign
              </button>
              <button
                type="button"
                onClick={() => setHouseSystem('placidus')}
                className={`touch-target px-2.5 py-2 rounded border text-xs font-medium cursor-pointer ${
                  houseSystem === 'placidus'
                    ? 'border-metal bg-accent-primary text-on-accent-primary'
                    : 'border-metal/40 bg-bg text-text-muted'
                }`}
              >
                Placidus
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-end">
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
        </div>

        <PlacePicker places={places} value={placeSel} onChange={setPlaceSel} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-text-muted">
            Múi giờ áp dụng tại thời điểm sinh:{' '}
            <strong className="text-surface-text">
              {formatOffsetHours(chart.tzOffsetMinutes)}
            </strong>{' '}
            {placeSel.mode === 'preset' && placeSel.tz ? `(${placeSel.tz})` : ''}
          </p>

          <button
            type="submit"
            className="touch-target px-6 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
          >
            Lập Bản Đồ Sao Natal Chart
          </button>
        </div>

        {formError ? (
          <p role="alert" className="text-xs text-accent-text">
            {formError}
          </p>
        ) : null}
      </form>

      {/* Cảnh báo */}
      {chart.warnings.length > 0 ||
      activePlaceInput === null ||
      chart.highLatitudeFallback ? (
        <div className="rounded border border-metal/50 bg-bg-elevated p-4 space-y-2 text-xs sm:text-sm">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-accent-text font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lưu Ý Thiên Văn &amp; Giới Hạn Dữ Liệu</span>
          </p>
          <ul className="space-y-1 text-surface-text">
            {chart.warnings.map((w) => (
              <li key={w}>· {WARNING_MESSAGES[w]}</li>
            ))}
            {activePlaceInput === null ? (
              <li>
                · Thiếu nơi sinh: hệ thống ẩn Cung Mọc (Rising) và 12 Nhà; chỉ hiển thị Cung Mặt
                Trời và Mặt Trăng.
              </li>
            ) : null}
            {chart.highLatitudeFallback ? (
              <li>
                · Vĩ độ vượt quá 66° ({activePlaceInput?.lat.toFixed(2)}°): hệ thống tự động chuyển
                hệ Nhà Placidus về <strong>Whole Sign</strong> để tránh biến dạng cực địa.
              </li>
            ) : null}
            {ambiguousOtherPlanets.map((p) => (
              <li key={p.id}>
                · {PLANET_NAMES_VI[p.id]} cũng đổi cung trong ngày này (có thể là{' '}
                {ZODIAC_SIGN_NAMES_VI[p.possibleSigns![0]]} hoặc{' '}
                {ZODIAC_SIGN_NAMES_VI[p.possibleSigns![1]]}).
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* KẾT QUẢ BẢN ĐỒ SAO */}
      <FoldedMapCard>
        <div className="space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/35 pb-4">
            <div className="space-y-1">
              <p className="font-ritual text-xs uppercase tracking-widest text-metal">
                NATAL ATLAS · {formatIsoSolarDate(activeBirthInput.date)} ·{' '}
                {formatOffsetHours(chart.tzOffsetMinutes)}
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                {isMissingTimeOrPlace
                  ? 'Bộ Đôi Mặt Trời & Mặt Trăng'
                  : 'Bộ Ba Big 3 & Bản Đồ Tinh Cầu'}
              </h2>
              {chart.houseSystem ? (
                <p className="text-xs text-text-muted">
                  Hệ Nhà:{' '}
                  <strong className="text-surface-text">
                    {chart.houseSystem === 'whole-sign' ? 'Whole Sign' : 'Placidus'}
                  </strong>{' '}
                  · MC (Thiên Đỉnh):{' '}
                  {chart.midheaven
                    ? `${ZODIAC_SIGN_NAMES_VI[chart.midheaven.sign]} ${chart.midheaven.degreeInSign.toFixed(1)}°`
                    : '—'}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyShare}
                className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded border border-metal/60 bg-bg text-xs sm:text-sm text-surface-text cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-metal" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-metal" aria-hidden="true" />
                )}
                <span>{copied ? 'Đã chép liên kết' : 'Chia sẻ bản đồ sao'}</span>
              </button>
              <ShareCard9x16Button
                realm="west"
                badge="NATAL CHART"
                headline={`Mặt Trời ${ZODIAC_SIGN_NAMES_VI[sunPlacement.sign]} · Mặt Trăng ${ZODIAC_SIGN_NAMES_VI[moonPlacement.sign]}`}
                subtitle={
                  chart.ascendant
                    ? `Cung Mọc ${ZODIAC_SIGN_NAMES_VI[chart.ascendant.sign]}`
                    : 'Bản Đồ Tinh Cầu Phương Tây'
                }
                highlights={[
                  {
                    label: 'Mặt Trời (Sun)',
                    value: ZODIAC_SIGN_NAMES_VI[sunPlacement.sign],
                  },
                  {
                    label: 'Mặt Trăng (Moon)',
                    value: ZODIAC_SIGN_NAMES_VI[moonPlacement.sign],
                  },
                  {
                    label: 'Cung Mọc (Rising)',
                    value: chart.ascendant
                      ? ZODIAC_SIGN_NAMES_VI[chart.ascendant.sign]
                      : 'Ẩn (thiếu giờ/nơi sinh)',
                  },
                  {
                    label: 'Hệ Nhà',
                    value: chart.houseSystem ?? '—',
                  },
                ]}
                sharePath={`/chia-se/ban-do-sao?${serializeBirthSearchParams({
                  date: activeBirthInput.date,
                  calendar: 'solar',
                  time: activeBirthInput.time,
                  placeId: placeSel.mode === 'preset' ? placeSel.placeId : undefined,
                })}`}
                fileName="ban-do-sao-9x16.png"
              />
              <WaxSealStamp topText="NATAL" bottomText="CHART" />
            </div>
          </div>

          {/* 3 thẻ Big 3 (Ẩn Rising khi thiếu giờ hoặc nơi sinh) */}
          <div
            className={`grid grid-cols-1 gap-4 ${
              isMissingTimeOrPlace ? 'sm:grid-cols-2' : 'md:grid-cols-3'
            }`}
          >
            {/* Sun Card */}
            <article className="rounded border border-metal/45 bg-bg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-metal font-medium">
                  <PlanetGlyphSvg planet="sun" className="w-4 h-4" />
                  <span>Cung Mặt Trời (Sun)</span>
                </span>
                <SignGlyphSvg sign={sunPlacement.sign} className="w-5 h-5 text-metal" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-surface-text">
                {sunPlacement.possibleSigns
                  ? `Có thể là ${ZODIAC_SIGN_NAMES_VI[sunPlacement.possibleSigns[0]]} hoặc ${ZODIAC_SIGN_NAMES_VI[sunPlacement.possibleSigns[1]]}`
                  : ZODIAC_SIGN_NAMES_VI[sunPlacement.sign]}
              </h3>
              <p className="text-xs text-text-muted">
                {sunPlacement.possibleSigns
                  ? 'Mặt Trời đi qua ranh giới cung trong ngày này.'
                  : `${sunPlacement.degreeInSign.toFixed(2)}° · ${
                      sunPlacement.house ? `Nhà ${sunPlacement.house}` : 'Bản sắc cốt lõi'
                    }`}
              </p>
              <Link
                href={`/phuong-tay/cung/${sunPlacement.sign}`}
                className="inline-block text-xs text-accent-text hover:underline"
              >
                Xem hồ sơ cung {ZODIAC_SIGN_NAMES_VI[sunPlacement.sign]} →
              </Link>
            </article>

            {/* Moon Card */}
            <article className="rounded border border-metal/45 bg-bg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-metal font-medium">
                  <PlanetGlyphSvg planet="moon" className="w-4 h-4" />
                  <span>Cung Mặt Trăng (Moon)</span>
                </span>
                <SignGlyphSvg sign={moonPlacement.sign} className="w-5 h-5 text-metal" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-surface-text">
                {moonPlacement.possibleSigns
                  ? `Có thể là ${ZODIAC_SIGN_NAMES_VI[moonPlacement.possibleSigns[0]]} hoặc ${ZODIAC_SIGN_NAMES_VI[moonPlacement.possibleSigns[1]]}`
                  : ZODIAC_SIGN_NAMES_VI[moonPlacement.sign]}
              </h3>
              <p className="text-xs text-text-muted">
                {moonPlacement.possibleSigns
                  ? 'Mặt Trăng di chuyển nhanh và đổi cung giữa 00:00 và 23:59.'
                  : `${moonPlacement.degreeInSign.toFixed(2)}° · ${
                      moonPlacement.house ? `Nhà ${moonPlacement.house}` : 'Thế giới nội tâm'
                    }`}
              </p>
              <Link
                href={`/phuong-tay/cung/${moonPlacement.sign}`}
                className="inline-block text-xs text-accent-text hover:underline"
              >
                Xem hồ sơ cung {ZODIAC_SIGN_NAMES_VI[moonPlacement.sign]} →
              </Link>
            </article>

            {/* Rising Card (CHỈ hiện khi có đủ giờ và nơi sinh) */}
            {!isMissingTimeOrPlace && chart.ascendant ? (
              <article className="rounded border border-metal/45 bg-bg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-metal font-medium font-ritual">
                    ASCENDANT · CUNG MỌC (RISING)
                  </span>
                  <SignGlyphSvg
                    sign={chart.ascendant.sign}
                    className="w-5 h-5 text-metal"
                  />
                </div>
                <h3 className="font-heading text-2xl font-bold text-surface-text">
                  {ZODIAC_SIGN_NAMES_VI[chart.ascendant.sign]}
                </h3>
                <p className="text-xs text-text-muted">
                  {chart.ascendant.degreeInSign.toFixed(2)}° · Đỉnh Nhà I (Diện mạo &amp; cách bước
                  vào đời)
                </p>
                <Link
                  href={`/phuong-tay/cung/${chart.ascendant.sign}`}
                  className="inline-block text-xs text-accent-text hover:underline"
                >
                  Xem hồ sơ cung {ZODIAC_SIGN_NAMES_VI[chart.ascendant.sign]} →
                </Link>
              </article>
            ) : null}
          </div>

          {/* Đồ hình Natal Chart SVG + Bảng vị trí thiên thể */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <NatalChartSvg
                chart={chart}
                showHouses={!isMissingTimeOrPlace}
                planetsToDisplay={
                  isMissingTimeOrPlace ? ['sun', 'moon'] : undefined
                }
              />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-heading text-xl font-bold text-surface-text">
                {isMissingTimeOrPlace
                  ? 'Vị Trí Mặt Trời & Mặt Trăng'
                  : 'Bảng Tọa Độ 10 Thiên Thể'}
              </h3>

              <div className="divide-y divide-metal/20 rounded border border-metal/35 bg-bg">
                {visiblePlanetsInUi.map((planet) => (
                  <div
                    key={planet.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanetGlyphSvg
                        planet={planet.id}
                        className="w-4 h-4 text-metal shrink-0"
                      />
                      <span className="font-medium text-surface-text">
                        {PLANET_NAMES_VI[planet.id]}
                      </span>
                      {planet.isRetrograde ? (
                        <span className="px-1.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-[10px]">
                          Nghịch hành
                        </span>
                      ) : null}
                    </div>

                    <div className="text-right">
                      {planet.possibleSigns ? (
                        <span className="text-accent-text font-medium">
                          Có thể là {ZODIAC_SIGN_NAMES_VI[planet.possibleSigns[0]]} hoặc{' '}
                          {ZODIAC_SIGN_NAMES_VI[planet.possibleSigns[1]]}
                        </span>
                      ) : (
                        <span className="text-surface-text">
                          {ZODIAC_SIGN_NAMES_VI[planet.sign]}{' '}
                          <span className="font-ritual text-metal">
                            {planet.degreeInSign.toFixed(2)}°
                          </span>
                          {planet.house ? ` · Nhà ${planet.house}` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bảng 12 Nhà & Góc chiếu (chỉ hiện khi có đủ giờ và nơi sinh) */}
          {!isMissingTimeOrPlace && chart.houses ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 border-t border-metal/30 pt-5">
              <div className="space-y-2.5">
                <h3 className="font-heading text-xl font-bold text-surface-text">
                  Mười Hai Nhà ({chart.houseSystem === 'whole-sign' ? 'Whole Sign' : 'Placidus'})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {chart.houses.map((h) => (
                    <div
                      key={h.house}
                      className="rounded border border-metal/30 bg-bg px-3 py-2"
                    >
                      <p className="font-ritual text-metal font-bold">Nhà {h.house}</p>
                      <p className="text-surface-text font-medium">
                        {ZODIAC_SIGN_NAMES_VI[h.sign]} {h.degreeInSign.toFixed(1)}°
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-heading text-xl font-bold text-surface-text">
                  Các Góc Chiếu Chính (Aspects)
                </h3>
                <div className="max-h-56 overflow-y-auto divide-y divide-metal/20 rounded border border-metal/30 bg-bg text-xs">
                  {chart.aspects.slice(0, 12).map((asp, idx) => (
                    <div
                      key={`${asp.planetA}-${asp.planetB}-${idx}`}
                      className="px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-surface-text">
                        {PLANET_NAMES_VI[asp.planetA]} — {PLANET_NAMES_VI[asp.planetB]}
                      </span>
                      <span className="text-metal font-medium">
                        {ASPECT_LABELS[asp.type]} (±{asp.orb}°)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          <p className="text-xs text-text-muted text-right">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </FoldedMapCard>

      {/* Lịch sử localStorage */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Bản Đồ Sao Đã Tra Cứu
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
          <p className="text-xs text-text-muted">Chưa có bản đồ sao nào được lưu.</p>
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
                    router.replace(`/phuong-tay/ban-do-sao?${item.query}`, {
                      scroll: false,
                    })
                  }
                  className="touch-target text-left min-w-0 cursor-pointer"
                >
                  <p className="text-sm font-heading font-semibold text-surface-text truncate">
                    {item.bigSummary}
                  </p>
                  <p className="text-[11px] text-text-muted truncate">{item.label}</p>
                </button>
                <button
                  type="button"
                  aria-label={`Xóa bản đồ sao ${item.label}`}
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
