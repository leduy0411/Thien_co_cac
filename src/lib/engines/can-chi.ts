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

/**
 * Bảng chuẩn 30 cặp (60 Hoa Giáp) Lục Thập Hoa Giáp Nạp Âm cổ điển
 * sắp xếp theo đúng thứ tự chỉ số cặp 0..29 (pairIndex = floor(sexagenaryIndex / 2)).
 */
export const LUC_THAP_HOA_GIAP_NAP_AM: ReadonlyArray<{
  name: string;
  element: NguHanh;
}> = [
  { name: 'Hải Trung Kim', element: 'kim' },     // 0: Giáp Tý / Ất Sửu
  { name: 'Lư Trung Hỏa', element: 'hoa' },      // 1: Bính Dần / Đinh Mão
  { name: 'Đại Lâm Mộc', element: 'moc' },       // 2: Mậu Thìn / Kỷ Tỵ
  { name: 'Lộ Bàng Thổ', element: 'tho' },       // 3: Canh Ngọ / Tân Mùi
  { name: 'Kiếm Phong Kim', element: 'kim' },    // 4: Nhâm Thân / Quý Dậu
  { name: 'Sơn Đầu Hỏa', element: 'hoa' },       // 5: Giáp Tuất / Ất Hợi
  { name: 'Giản Hạ Thủy', element: 'thuy' },     // 6: Bính Tý / Đinh Sửu
  { name: 'Thành Đầu Thổ', element: 'tho' },     // 7: Mậu Dần / Kỷ Mão
  { name: 'Bạch Lạp Kim', element: 'kim' },      // 8: Canh Thìn / Tân Tỵ
  { name: 'Dương Liễu Mộc', element: 'moc' },    // 9: Nhâm Ngọ / Quý Mùi
  { name: 'Tuyền Trung Thủy', element: 'thuy' }, // 10: Giáp Thân / Ất Dậu
  { name: 'Ốc Thượng Thổ', element: 'tho' },     // 11: Bính Tuất / Đinh Hợi
  { name: 'Tích Lịch Hỏa', element: 'hoa' },     // 12: Mậu Tý / Kỷ Sửu
  { name: 'Tùng Bách Mộc', element: 'moc' },     // 13: Canh Dần / Tân Mão
  { name: 'Trường Lưu Thủy', element: 'thuy' },  // 14: Nhâm Thìn / Quý Tỵ
  { name: 'Sa Trung Kim', element: 'kim' },      // 15: Giáp Ngọ / Ất Mùi
  { name: 'Sơn Hạ Hỏa', element: 'hoa' },        // 16: Bính Thân / Đinh Dậu
  { name: 'Bình Địa Mộc', element: 'moc' },      // 17: Mậu Tuất / Kỷ Hợi
  { name: 'Bích Thượng Thổ', element: 'tho' },   // 18: Canh Tý / Tân Sửu
  { name: 'Kim Bạch Kim', element: 'kim' },      // 19: Nhâm Dần / Quý Mão
  { name: 'Phú Đăng Hỏa', element: 'hoa' },      // 20: Giáp Thìn / Ất Tỵ
  { name: 'Thiên Hà Thủy', element: 'thuy' },    // 21: Bính Ngọ / Đinh Mùi
  { name: 'Đại Trạch Thổ', element: 'tho' },     // 22: Mậu Thân / Kỷ Dậu
  { name: 'Thoa Xuyến Kim', element: 'kim' },    // 23: Canh Tuất / Tân Hợi
  { name: 'Tang Đố Mộc', element: 'moc' },       // 24: Nhâm Tý / Quý Sửu
  { name: 'Đại Khê Thủy', element: 'thuy' },     // 25: Giáp Dần / Ất Mão
  { name: 'Sa Trung Thổ', element: 'tho' },      // 26: Bính Thìn / Đinh Tỵ
  { name: 'Thiên Thượng Hỏa', element: 'hoa' },  // 27: Mậu Ngọ / Kỷ Mùi
  { name: 'Thạch Lựu Mộc', element: 'moc' },     // 28: Canh Thân / Tân Dậu
  { name: 'Đại Hải Thủy', element: 'thuy' },     // 29: Nhâm Tuất / Quý Hợi
];

function posMod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

/**
 * Tính chỉ số Lục Thập Hoa Giáp [0..59] (0 = Giáp Tý, 1 = Ất Sửu, ..., 59 = Quý Hợi)
 * từ cặp (canIndex 0..9, chiIndex 0..11) cùng tính Âm/Dương.
 */
export function sexagenaryIndexFromCanChi(
  canIndex: number,
  chiIndex: number
): number {
  const c = posMod(canIndex, 10);
  const b = posMod(chiIndex, 12);
  if (c % 2 !== b % 2) {
    throw new RangeError(
      `Tổ hợp Can Chi không hợp lệ trong Lục Thập Hoa Giáp: ${THIEN_CAN[c]} ${DIA_CHI[b]}`
    );
  }
  return posMod(6 * c - 5 * b, 60);
}

/**
 * Tra cứu Ngũ Hành Nạp Âm chuẩn từ (canIndex, chiIndex) trong 60 Hoa Giáp.
 */
export function getNapAmFromCanChi(
  canIndex: number,
  chiIndex: number
): { name: string; element: NguHanh; sexagenaryIndex: number; pairIndex: number } {
  const sexagenaryIndex = sexagenaryIndexFromCanChi(canIndex, chiIndex);
  const pairIndex = Math.floor(sexagenaryIndex / 2);
  const entry = LUC_THAP_HOA_GIAP_NAP_AM[pairIndex];
  return {
    name: entry.name,
    element: entry.element,
    sexagenaryIndex,
    pairIndex,
  };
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
