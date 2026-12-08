import type {
  BirthTime,
  CanChiPillar,
  ChartWarning,
  LateRatMode,
  NguHanh,
  Polarity,
  SolarDate,
} from '@/lib/engines/types';
import { solarToJdn, validateBirthTime } from '@/lib/engines/time';

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const CAN_ELEMENTS: readonly NguHanh[] = [
  'moc',  // Giáp
  'moc',  // Ất
  'hoa',  // Bính
  'hoa',  // Đinh
  'tho',  // Mậu
  'tho',  // Kỷ
  'kim',  // Canh
  'kim',  // Tân
  'thuy', // Nhâm
  'thuy', // Quý
];

export const CHI_ELEMENTS: readonly NguHanh[] = [
  'thuy', // Tý
  'tho',  // Sửu
  'moc',  // Dần
  'moc',  // Mão
  'tho',  // Thìn
  'hoa',  // Tỵ
  'hoa',  // Ngọ
  'tho',  // Mùi
  'kim',  // Thân
  'kim',  // Dậu
  'tho',  // Tuất
  'thuy', // Hợi
];

function posMod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export function buildCanChiPillar(canIndex: number, chiIndex: number): CanChiPillar {
  const cIdx = posMod(canIndex, 10);
  const bIdx = posMod(chiIndex, 12);
  const can = THIEN_CAN[cIdx];
  const chi = DIA_CHI[bIdx];
  const polarity: Polarity = cIdx % 2 === 0 ? 'duong' : 'am';

  return {
    canIndex: cIdx,
    chiIndex: bIdx,
    can,
    chi,
    name: `${can} ${chi}`,
    canElement: CAN_ELEMENTS[cIdx],
    chiElement: CHI_ELEMENTS[bIdx],
    polarity,
  };
}

/**
 * Can Chi của năm: can = (year + 6) % 10, chi = (year + 8) % 12.
 * - Với Tử Vi / Âm lịch: truyền năm Âm lịch (đổi tại mùng 1 Tết).
 * - Với Bát Tự: truyền năm Tiết Khí (đổi tại Lập Xuân).
 */
export function yearPillar(year: number): CanChiPillar {
  const canIdx = posMod(year + 6, 10);
  const chiIdx = posMod(year + 8, 12);
  return buildCanChiPillar(canIdx, chiIdx);
}

/**
 * Can Chi của ngày từ Julian Day Number nguyên:
 * can = (jd + 9) % 10, chi = (jd + 1) % 12.
 * Ví dụ: 2000-01-01 (jd 2451545) -> Mậu Ngọ.
 */
export function dayPillarFromJdn(jd: number): CanChiPillar {
  const canIdx = posMod(jd + 9, 10);
  const chiIdx = posMod(jd + 1, 12);
  return buildCanChiPillar(canIdx, chiIdx);
}

export function dayPillarFromSolarDate(date: SolarDate): CanChiPillar {
  return dayPillarFromJdn(solarToJdn(date));
}

/**
 * Trụ tháng theo THÁNG ÂM LỊCH (dùng cho Lịch Vạn Niên & Tử Vi, KHÔNG dùng cho Bát Tự):
 * can = (year * 12 + month + 3) % 10, chi = (month + 1) % 12.
 * (Với tháng nhuận Âm lịch, vẫn truyền số `month` 1..12 của tháng đó).
 */
export function lunarMonthPillar(lunarYear: number, lunarMonth: number): CanChiPillar {
  if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) {
    throw new RangeError(`Tháng Âm lịch không hợp lệ: ${lunarMonth}`);
  }
  const canIdx = posMod(lunarYear * 12 + lunarMonth + 3, 10);
  const chiIdx = posMod(lunarMonth + 1, 12);
  return buildCanChiPillar(canIdx, chiIdx);
}

/**
 * Trụ tháng theo 12 TIẾT (dùng riêng cho Bát Tự, KHÔNG dùng lẫn với lunarMonthPillar):
 * - `battuYearStemIndex`: chỉ số Thiên Can (0..9) của trụ năm Bát Tự (đã đổi tại Lập Xuân).
 * - `tietMonthOrder`: thứ tự tháng Tiết Khí từ 1..12 (1 = Dần / Lập Xuân, ..., 12 = Sửu / Tiểu Hàn).
 * - Công thức Ngũ Hổ Độn: can tháng Dần = (canNăm * 2 + 2) % 10; chi = (tietMonthOrder + 1) % 12.
 */
export function batTuMonthPillar(
  battuYearStemIndex: number,
  tietMonthOrder: number
): CanChiPillar {
  if (
    !Number.isInteger(tietMonthOrder) ||
    tietMonthOrder < 1 ||
    tietMonthOrder > 12
  ) {
    throw new RangeError(`Thứ tự tháng Tiết Khí phải từ 1..12: ${tietMonthOrder}`);
  }
  const danStem = posMod(battuYearStemIndex * 2 + 2, 10);
  const canIdx = posMod(danStem + (tietMonthOrder - 1), 10);
  const chiIdx = posMod(tietMonthOrder + 1, 12);
  return buildCanChiPillar(canIdx, chiIdx);
}

/**
 * Chỉ số Địa Chi của giờ (0 = Tý .. 11 = Hợi):
 * chi = floor(((hour + 1) % 24) / 2).
 */
export function hourBranchIndex(hour: number): number {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError(`Giờ phải là số nguyên 0..23: ${hour}`);
  }
  return Math.floor(((hour + 1) % 24) / 2);
}

/**
 * Trụ giờ từ chỉ số Thiên Can của ngày hiệu lực và giờ địa phương (0..23):
 * can = (canNgày * 2 + chiGiờ) % 10.
 */
export function hourPillar(dayStemIndex: number, hour: number): CanChiPillar {
  const chiIdx = hourBranchIndex(hour);
  const canIdx = posMod(dayStemIndex * 2 + chiIdx, 10);
  return buildCanChiPillar(canIdx, chiIdx);
}

export interface ResolvedDayAndHourPillars {
  effectiveJdn: number;
  dayPillar: CanChiPillar;
  hourPillar: CanChiPillar | null;
  warnings: ChartWarning[];
}

/**
 * Tính đồng thời trụ Ngày và trụ Giờ theo quy ước Giờ Tý (23:00–23:59):
 * - Nếu `time === null`: trả `hourPillar: null` và cảnh báo `unknown-birth-time`.
 * - Nếu `time.hour === 23`:
 *   + `'next-day-at-23'` (mặc định): đổi sang ngày kế tiếp lúc 23:00 (`effectiveJdn = jdn + 1`).
 *   + `'same-day-until-24'`: giữ nguyên ngày hiện tại đến 24:00 (`effectiveJdn = jdn`).
 *   + Cả hai chế độ đều phát cảnh báo `rat-hour-ambiguous`.
 */
export function resolveDayAndHourPillars(
  jdn: number,
  time: BirthTime | null,
  lateRatMode: LateRatMode = 'next-day-at-23'
): ResolvedDayAndHourPillars {
  if (time === null) {
    return {
      effectiveJdn: jdn,
      dayPillar: dayPillarFromJdn(jdn),
      hourPillar: null,
      warnings: ['unknown-birth-time'],
    };
  }

  validateBirthTime(time);

  const warnings: ChartWarning[] = [];
  let effectiveJdn = jdn;

  if (time.hour === 23) {
    warnings.push('rat-hour-ambiguous');
    if (lateRatMode === 'next-day-at-23') {
      effectiveJdn = jdn + 1;
    }
  }

  const resolvedDayPillar = dayPillarFromJdn(effectiveJdn);
  const resolvedHourPillar = hourPillar(resolvedDayPillar.canIndex, time.hour);

  return {
    effectiveJdn,
    dayPillar: resolvedDayPillar,
    hourPillar: resolvedHourPillar,
    warnings,
  };
}
