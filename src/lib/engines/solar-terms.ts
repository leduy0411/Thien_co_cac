import { SearchSunLongitude, SunPosition } from 'astronomy-engine';
import type {
  CanChiPillar,
  SolarTerm,
  SolarTermKind,
} from '@/lib/engines/types';
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  utcDateToJulianDay,
} from '@/lib/engines/time';
import { batTuMonthPillar, yearPillar } from '@/lib/engines/can-chi';

export interface SolarTermDefinition {
  id: string;
  name: string;
  longitude: number;
  kind: SolarTermKind;
  tietMonthOrder: number;
  /** Tháng Dương xấp xỉ để mở cửa sổ tìm kiếm (0 = tháng 1 .. 11 = tháng 12; -1 = tháng 12 năm trước) */
  searchWindowMonthOffset: number;
  searchWindowDay: number;
}

/**
 * Danh mục 24 Tiết Khí theo thứ tự xuất hiện trong năm Dương lịch (từ tháng 1 đến tháng 12).
 * 12 Tiết (bội lẻ của 15°): dùng để phân tháng Bát Tự (Lập Xuân 315° đổi năm & mở tháng Dần = 1).
 * 12 Trung khí (bội chẵn của 15°, tức bội của 30°): dùng để định tháng Âm lịch & nhuận.
 */
export const SOLAR_TERM_DEFINITIONS: readonly SolarTermDefinition[] = [
  {
    id: 'tieu-han',
    name: 'Tiểu Hàn',
    longitude: 285,
    kind: 'tiet',
    tietMonthOrder: 12,
    searchWindowMonthOffset: -1,
    searchWindowDay: 22,
  },
  {
    id: 'dai-han',
    name: 'Đại Hàn',
    longitude: 300,
    kind: 'trung-khi',
    tietMonthOrder: 12,
    searchWindowMonthOffset: 0,
    searchWindowDay: 5,
  },
  {
    id: 'lap-xuan',
    name: 'Lập Xuân',
    longitude: 315,
    kind: 'tiet',
    tietMonthOrder: 1,
    searchWindowMonthOffset: 0,
    searchWindowDay: 20,
  },
  {
    id: 'vu-thuy',
    name: 'Vũ Thủy',
    longitude: 330,
    kind: 'trung-khi',
    tietMonthOrder: 1,
    searchWindowMonthOffset: 1,
    searchWindowDay: 4,
  },
  {
    id: 'kinh-trap',
    name: 'Kinh Trập',
    longitude: 345,
    kind: 'tiet',
    tietMonthOrder: 2,
    searchWindowMonthOffset: 1,
    searchWindowDay: 19,
  },
  {
    id: 'xuan-phan',
    name: 'Xuân Phân',
    longitude: 0,
    kind: 'trung-khi',
    tietMonthOrder: 2,
    searchWindowMonthOffset: 2,
    searchWindowDay: 5,
  },
  {
    id: 'thanh-minh',
    name: 'Thanh Minh',
    longitude: 15,
    kind: 'tiet',
    tietMonthOrder: 3,
    searchWindowMonthOffset: 2,
    searchWindowDay: 20,
  },
  {
    id: 'coc-vu',
    name: 'Cốc Vũ',
    longitude: 30,
    kind: 'trung-khi',
    tietMonthOrder: 3,
    searchWindowMonthOffset: 3,
    searchWindowDay: 4,
  },
  {
    id: 'lap-ha',
    name: 'Lập Hạ',
    longitude: 45,
    kind: 'tiet',
    tietMonthOrder: 4,
    searchWindowMonthOffset: 3,
    searchWindowDay: 20,
  },
  {
    id: 'tieu-man',
    name: 'Tiểu Mãn',
    longitude: 60,
    kind: 'trung-khi',
    tietMonthOrder: 4,
    searchWindowMonthOffset: 4,
    searchWindowDay: 5,
  },
  {
    id: 'mang-chung',
    name: 'Mang Chủng',
    longitude: 75,
    kind: 'tiet',
    tietMonthOrder: 5,
    searchWindowMonthOffset: 4,
    searchWindowDay: 21,
  },
  {
    id: 'ha-chi',
    name: 'Hạ Chí',
    longitude: 90,
    kind: 'trung-khi',
    tietMonthOrder: 5,
    searchWindowMonthOffset: 5,
    searchWindowDay: 6,
  },
  {
    id: 'tieu-thu',
    name: 'Tiểu Thử',
    longitude: 105,
    kind: 'tiet',
    tietMonthOrder: 6,
    searchWindowMonthOffset: 5,
    searchWindowDay: 21,
  },
  {
    id: 'dai-thu',
    name: 'Đại Thử',
    longitude: 120,
    kind: 'trung-khi',
    tietMonthOrder: 6,
    searchWindowMonthOffset: 6,
    searchWindowDay: 7,
  },
  {
    id: 'lap-thu',
    name: 'Lập Thu',
    longitude: 135,
    kind: 'tiet',
    tietMonthOrder: 7,
    searchWindowMonthOffset: 6,
    searchWindowDay: 23,
  },
  {
    id: 'xu-thu',
    name: 'Xử Thử',
    longitude: 150,
    kind: 'trung-khi',
    tietMonthOrder: 7,
    searchWindowMonthOffset: 7,
    searchWindowDay: 7,
  },
  {
    id: 'bach-lo',
    name: 'Bạch Lộ',
    longitude: 165,
    kind: 'tiet',
    tietMonthOrder: 8,
    searchWindowMonthOffset: 7,
    searchWindowDay: 23,
  },
  {
    id: 'thu-phan',
    name: 'Thu Phân',
    longitude: 180,
    kind: 'trung-khi',
    tietMonthOrder: 8,
    searchWindowMonthOffset: 8,
    searchWindowDay: 7,
  },
  {
    id: 'han-lo',
    name: 'Hàn Lộ',
    longitude: 195,
    kind: 'tiet',
    tietMonthOrder: 9,
    searchWindowMonthOffset: 8,
    searchWindowDay: 23,
  },
  {
    id: 'suong-giang',
    name: 'Sương Giáng',
    longitude: 210,
    kind: 'trung-khi',
    tietMonthOrder: 9,
    searchWindowMonthOffset: 9,
    searchWindowDay: 8,
  },
  {
    id: 'lap-dong',
    name: 'Lập Đông',
    longitude: 225,
    kind: 'tiet',
    tietMonthOrder: 10,
    searchWindowMonthOffset: 9,
    searchWindowDay: 23,
  },
  {
    id: 'tieu-tuyet',
    name: 'Tiểu Tuyết',
    longitude: 240,
    kind: 'trung-khi',
    tietMonthOrder: 10,
    searchWindowMonthOffset: 10,
    searchWindowDay: 7,
  },
  {
    id: 'dai-tuyet',
    name: 'Đại Tuyết',
    longitude: 255,
    kind: 'tiet',
    tietMonthOrder: 11,
    searchWindowMonthOffset: 10,
    searchWindowDay: 22,
  },
  {
    id: 'dong-chi',
    name: 'Đông Chí',
    longitude: 270,
    kind: 'trung-khi',
    tietMonthOrder: 11,
    searchWindowMonthOffset: 11,
    searchWindowDay: 6,
  },
] as const;

const solarTermsYearCache = new Map<number, readonly SolarTerm[]>();

function signedAngleDiffDeg(lon: number, targetLon: number): number {
  let diff = lon - targetLon;
  while (diff <= -180) {
    diff += 360;
  }
  while (diff > 180) {
    diff -= 360;
  }
  return diff;
}

/**
 * Dự phòng bisection độ chính xác < 0.5 giây nếu SearchSunLongitude không trả kết quả.
 */
export function bisectSunLongitudeUtc(
  targetLongitude: number,
  windowStartMs: number,
  windowEndMs: number
): Date {
  let lo = windowStartMs;
  let hi = windowEndMs;
  for (let i = 0; i < 46; i += 1) {
    const mid = 0.5 * (lo + hi);
    const elon = SunPosition(new Date(mid)).elon;
    if (signedAngleDiffDeg(elon, targetLongitude) < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return new Date(0.5 * (lo + hi));
}

function findTermInstantUtc(
  targetLongitude: number,
  windowStartUtc: Date,
  limitDays: number
): Date {
  if (typeof SearchSunLongitude === 'function') {
    const found = SearchSunLongitude(targetLongitude, windowStartUtc, limitDays);
    if (found) {
      return found.date;
    }
  }
  const startMs = windowStartUtc.getTime();
  const endMs = startMs + limitDays * 86_400_000;
  return bisectSunLongitudeUtc(targetLongitude, startMs, endMs);
}

/**
 * Hàm nội bộ cho phép tính cả vùng đệm năm 1899 và 2101 (phục vụ tra biên đầu 1900 / cuối 2100).
 */
export function getSolarTermsForYearInternal(year: number): readonly SolarTerm[] {
  const cached = solarTermsYearCache.get(year);
  if (cached) {
    return cached;
  }

  const computed: SolarTerm[] = SOLAR_TERM_DEFINITIONS.map((def) => {
    const startUtc =
      def.searchWindowMonthOffset === -1
        ? new Date(Date.UTC(year - 1, 11, def.searchWindowDay, 0, 0, 0))
        : new Date(
            Date.UTC(year, def.searchWindowMonthOffset, def.searchWindowDay, 0, 0, 0)
          );

    const utcDate = findTermInstantUtc(def.longitude, startUtc, 32);

    return {
      id: def.id,
      name: def.name,
      longitude: def.longitude,
      kind: def.kind,
      tietMonthOrder: def.tietMonthOrder,
      utcDate,
      utcIso: utcDate.toISOString(),
      julianDayUtc: utcDateToJulianDay(utcDate),
      year,
    };
  });

  const frozen = Object.freeze(computed);
  solarTermsYearCache.set(year, frozen);
  return frozen;
}

/**
 * Lấy danh sách 24 Tiết Khí của một năm Dương lịch (1900–2100), có cache theo năm.
 */
export function getSolarTermsForYear(year: number): readonly SolarTerm[] {
  if (
    !Number.isInteger(year) ||
    year < MIN_SUPPORTED_YEAR ||
    year > MAX_SUPPORTED_YEAR
  ) {
    throw new RangeError(
      `Năm tra cứu Tiết Khí ${year} nằm ngoài phạm vi ${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR}.`
    );
  }
  return getSolarTermsForYearInternal(year);
}

export function getSolarTermById(year: number, id: string): SolarTerm {
  const terms = getSolarTermsForYear(year);
  const found = terms.find((t) => t.id === id);
  if (!found) {
    throw new RangeError(`Không tìm thấy Tiết Khí "${id}" trong năm ${year}.`);
  }
  return found;
}

export function getSolarTermByLongitude(year: number, longitude: number): SolarTerm {
  const normalized = ((longitude % 360) + 360) % 360;
  const terms = getSolarTermsForYear(year);
  const found = terms.find((t) => t.longitude === normalized);
  if (!found) {
    throw new RangeError(
      `Kinh độ ${longitude}° không khớp với bội số 15° của 24 Tiết Khí.`
    );
  }
  return found;
}

export interface ResolvedBattuYearMonth {
  solarTermYear: number;
  tietMonthOrder: number;
  activeTiet: SolarTerm;
  nearestTietDistanceMinutes: number;
  isNearTermBoundary: boolean;
  yearPillar: CanChiPillar;
  monthPillar: CanChiPillar;
}

/**
 * Xác định năm Tiết Khí (đổi tại Lập Xuân 315°) và tháng Tiết Khí (đổi tại 12 Tiết)
 * cho thời điểm UTC bất kỳ trong giai đoạn 1900–2100.
 */
export function resolveBattuYearAndMonthAtUtc(
  utcDate: Date,
  nearBoundaryMinutes = 30
): ResolvedBattuYearMonth {
  const utcYear = utcDate.getUTCFullYear();
  if (utcYear < MIN_SUPPORTED_YEAR - 1 || utcYear > MAX_SUPPORTED_YEAR + 1) {
    throw new RangeError(
      `Thời điểm UTC ${utcDate.toISOString()} nằm ngoài dải hỗ trợ Tiết Khí.`
    );
  }

  const utcMs = utcDate.getTime();
  const prevTiets = getSolarTermsForYearInternal(utcYear - 1).filter(
    (t) => t.kind === 'tiet'
  );
  const currTiets = getSolarTermsForYearInternal(utcYear).filter(
    (t) => t.kind === 'tiet'
  );
  const nextTiets = getSolarTermsForYearInternal(utcYear + 1).filter(
    (t) => t.kind === 'tiet'
  );

  const allTiets = [...prevTiets, ...currTiets, ...nextTiets];

  let activeTiet = allTiets[0];
  let nearestDiffMs = Number.POSITIVE_INFINITY;

  for (const tiet of allTiets) {
    const tietMs = tiet.utcDate.getTime();
    const diff = Math.abs(utcMs - tietMs);
    if (diff < nearestDiffMs) {
      nearestDiffMs = diff;
    }
    if (tietMs <= utcMs) {
      activeTiet = tiet;
    }
  }

  const lapXuanCurr = currTiets.find((t) => t.id === 'lap-xuan')!;
  const lapXuanNext = nextTiets.find((t) => t.id === 'lap-xuan')!;

  let solarTermYear: number;
  if (utcMs >= lapXuanNext.utcDate.getTime()) {
    solarTermYear = utcYear + 1;
  } else if (utcMs >= lapXuanCurr.utcDate.getTime()) {
    solarTermYear = utcYear;
  } else {
    solarTermYear = utcYear - 1;
  }

  const yPillar = yearPillar(solarTermYear);
  const mPillar = batTuMonthPillar(yPillar.canIndex, activeTiet.tietMonthOrder);
  const nearestTietDistanceMinutes = nearestDiffMs / 60_000;

  return {
    solarTermYear,
    tietMonthOrder: activeTiet.tietMonthOrder,
    activeTiet,
    nearestTietDistanceMinutes,
    isNearTermBoundary: nearestTietDistanceMinutes <= nearBoundaryMinutes,
    yearPillar: yPillar,
    monthPillar: mPillar,
  };
}
