import { SearchMoonPhase } from 'astronomy-engine';
import type {
  LunarDateInput,
  LunarDay,
  SolarDate,
} from '@/lib/engines/types';
import {
  MAX_SUPPORTED_JDN,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_JDN,
  MIN_SUPPORTED_YEAR,
  jdnToSolar,
  solarToJdn,
  solarToJdnUnchecked,
  utcDateToJulianDay,
} from '@/lib/engines/time';
import {
  dayPillarFromJdn,
  lunarMonthPillar,
  yearPillar,
} from '@/lib/engines/can-chi';
import { bisectSunLongitudeUtc } from '@/lib/engines/solar-terms';

/** Múi giờ chuẩn Lịch Âm Việt Nam (Hồ Ngọc Đức): UTC+7 */
const VN_TIMEZONE_HOURS = 7;

/** Chu kỳ tháng giao hội trung bình (synodic month) và mốc Sóc k = 0 đầu năm 1900 */
const SYNODIC_MONTH_DAYS = 29.530588853;
const EPOCH_NEW_MOON_JDN = 2415021.076998695;

export interface LunarMajorTermInfo {
  /** Kinh độ Trung khí (bội số của 30°: 300, 330, 0, 30, ..., 270) */
  longitude: number;
  /** Thời điểm chính xác theo UTC do lunar-calendar tính bằng bisection */
  utcDate: Date;
  /** Ngày JDN địa phương (UTC+7) chứa thời điểm Trung khí */
  localDayJdn: number;
}

export interface LunarMonthDescriptor {
  month: number;
  isLeapMonth: boolean;
  startJdn: number;
  length: 29 | 30;
}

const newMoonDayCache = new Map<number, number>();
const majorTermsCache = new Map<number, readonly LunarMajorTermInfo[]>();
const month11Cache = new Map<number, { k11: number; startJdn: number }>();
const lunarYearMonthsCache = new Map<number, readonly LunarMonthDescriptor[]>();

/**
 * Quy đổi một thời điểm UTC sang JDN ngày địa phương tại UTC+7 (00:00..23:59:59.999 UTC+7).
 */
function utcDateToLocalUtc7Jdn(utcDate: Date): number {
  const jdUtc = utcDateToJulianDay(utcDate);
  return Math.floor(jdUtc + 0.5 + VN_TIMEZONE_HOURS / 24);
}

/**
 * Ngày Sóc thứ `k` (tính từ đầu năm 1900) theo múi giờ Việt Nam UTC+7.
 */
export function getNewMoonDayUtc7(k: number): number {
  const cached = newMoonDayCache.get(k);
  if (cached !== undefined) {
    return cached;
  }

  const approxJd = 2415020.75933 + 29.53058868 * k - 5;
  const searchStart = new Date((approxJd - 2440587.5) * 86_400_000);
  const found = SearchMoonPhase(0, searchStart, 10);
  if (!found) {
    throw new Error(`Không tìm được điểm Sóc cho chỉ số k = ${k}.`);
  }

  const localDayJdn = utcDateToLocalUtc7Jdn(found.date);
  newMoonDayCache.set(k, localDayJdn);
  return localDayJdn;
}

const MAJOR_TERM_WINDOWS: ReadonlyArray<{
  longitude: number;
  monthIndex0: number;
  startDay: number;
}> = [
  { longitude: 300, monthIndex0: 0, startDay: 5 },   // Đại Hàn
  { longitude: 330, monthIndex0: 1, startDay: 4 },   // Vũ Thủy
  { longitude: 0, monthIndex0: 2, startDay: 5 },     // Xuân Phân
  { longitude: 30, monthIndex0: 3, startDay: 4 },    // Cốc Vũ
  { longitude: 60, monthIndex0: 4, startDay: 5 },    // Tiểu Mãn
  { longitude: 90, monthIndex0: 5, startDay: 6 },    // Hạ Chí
  { longitude: 120, monthIndex0: 6, startDay: 7 },   // Đại Thử
  { longitude: 150, monthIndex0: 7, startDay: 7 },   // Xử Thử
  { longitude: 180, monthIndex0: 8, startDay: 7 },   // Thu Phân
  { longitude: 210, monthIndex0: 9, startDay: 8 },   // Sương Giáng
  { longitude: 240, monthIndex0: 10, startDay: 7 },  // Tiểu Tuyết
  { longitude: 270, monthIndex0: 11, startDay: 6 },  // Đông Chí
];

/**
 * Tính 12 Trung khí của năm Dương lịch `year` (dùng trực tiếp cho thuật toán lịch Âm
 * và mở để kiểm tra chéo < 5 phút với `solar-terms.ts` trên toàn dải 1900–2100).
 */
export function getLunarMajorTermsForYear(
  year: number
): readonly LunarMajorTermInfo[] {
  const cached = majorTermsCache.get(year);
  if (cached) {
    return cached;
  }

  const list: LunarMajorTermInfo[] = MAJOR_TERM_WINDOWS.map((win) => {
    const startMs = Date.UTC(year, win.monthIndex0, win.startDay, 0, 0, 0);
    const endMs = startMs + 32 * 86_400_000;
    const utcDate = bisectSunLongitudeUtc(win.longitude, startMs, endMs);
    return {
      longitude: win.longitude,
      utcDate,
      localDayJdn: utcDateToLocalUtc7Jdn(utcDate),
    };
  });

  const frozen = Object.freeze(list);
  majorTermsCache.set(year, frozen);
  return frozen;
}

/**
 * Tìm chỉ số Sóc `k` của tháng Âm lịch chứa ngày `jdn` sao cho:
 * getNewMoonDayUtc7(k) <= jdn < getNewMoonDayUtc7(k + 1).
 */
function findLunationIndexForJdn(jdn: number): number {
  let k = Math.floor((jdn - EPOCH_NEW_MOON_JDN) / SYNODIC_MONTH_DAYS);
  while (getNewMoonDayUtc7(k + 1) <= jdn) {
    k += 1;
  }
  while (getNewMoonDayUtc7(k) > jdn) {
    k -= 1;
  }
  return k;
}

/**
 * Tìm tháng 11 Âm lịch của năm Dương `year` theo đúng quy tắc Hồ Ngọc Đức:
 * Tháng 11 là tháng Âm lịch chứa ngày Đông Chí (kinh độ Mặt Trời 270°) theo UTC+7.
 */
function getLunarMonth11Info(year: number): { k11: number; startJdn: number } {
  const cached = month11Cache.get(year);
  if (cached) {
    return cached;
  }

  const dongChi = getLunarMajorTermsForYear(year).find(
    (t) => t.longitude === 270
  )!;
  const k11 = findLunationIndexForJdn(dongChi.localDayJdn);
  const startJdn = getNewMoonDayUtc7(k11);

  const info = { k11, startJdn };
  month11Cache.set(year, info);
  return info;
}

/**
 * Kiểm tra xem tháng Âm lịch [startJdn, nextStartJdn) có chứa ít nhất một Trung khí không.
 */
function monthContainsMajorTerm(
  startJdn: number,
  nextStartJdn: number,
  approxYear: number
): boolean {
  for (let y = approxYear - 1; y <= approxYear + 1; y += 1) {
    const terms = getLunarMajorTermsForYear(y);
    for (const term of terms) {
      if (term.localDayJdn >= startJdn && term.localDayJdn < nextStartJdn) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Khi giữa hai tháng 11 (`k11A` và `k11B`) có 13 tháng (`k11B - k11A === 13`),
 * tìm vị trí lệch `1..12` của tháng nhuận — là tháng đầu tiên sau tháng 11 không chứa Trung khí.
 */
function findLeapMonthOffset(k11A: number, approxYear: number): number {
  for (let offset = 1; offset <= 12; offset += 1) {
    const mStart = getNewMoonDayUtc7(k11A + offset);
    const mNext = getNewMoonDayUtc7(k11A + offset + 1);
    if (!monthContainsMajorTerm(mStart, mNext, approxYear)) {
      return offset;
    }
  }
  return 12;
}

/**
 * Lập bảng toàn bộ 12 (hoặc 13) tháng của một năm Âm lịch `lunarYear` (hỗ trợ 1899..2100).
 */
export function getLunarYearMonths(
  lunarYear: number
): readonly LunarMonthDescriptor[] {
  const cached = lunarYearMonthsCache.get(lunarYear);
  if (cached) {
    return cached;
  }

  // Năm Âm lịch Y gồm:
  // - Phần đầu (tháng 1..10, có thể kèm 1 tháng nhuận <= 10) nằm trong chu kỳ từ tháng 11 năm Y-1 đến trước tháng 11 năm Y.
  // - Phần cuối (tháng 11, tháng 12, có thể kèm tháng 11 nhuận) nằm ở đầu chu kỳ từ tháng 11 năm Y đến tháng 11 năm Y+1.
  const cyclePrevA = getLunarMonth11Info(lunarYear - 1);
  const cyclePrevB = getLunarMonth11Info(lunarYear);
  const cycleCurrB = getLunarMonth11Info(lunarYear + 1);

  const descriptors: LunarMonthDescriptor[] = [];

  const collectCycleMonths = (
    k11Start: number,
    k11End: number,
    baseYear: number,
    filterYear: number
  ) => {
    const hasLeap = k11End - k11Start === 13;
    const leapOffset = hasLeap ? findLeapMonthOffset(k11Start, baseYear + 1) : -1;
    const totalMonths = k11End - k11Start;

    for (let diff = 0; diff < totalMonths; diff += 1) {
      const k = k11Start + diff;
      const startJdn = getNewMoonDayUtc7(k);
      const nextStartJdn = getNewMoonDayUtc7(k + 1);
      const length = (nextStartJdn - startJdn) as 29 | 30;

      let month = diff + 11;
      let isLeapMonth = false;

      if (hasLeap && diff >= leapOffset) {
        month = diff + 10;
        if (diff === leapOffset) {
          isLeapMonth = true;
        }
      }

      let mYear = baseYear + 1;
      if (month > 12) {
        month -= 12;
      }
      if (month >= 11 && diff < 4) {
        mYear = baseYear;
      }

      if (mYear === filterYear) {
        descriptors.push({
          month,
          isLeapMonth,
          startJdn,
          length,
        });
      }
    }
  };

  collectCycleMonths(
    cyclePrevA.k11,
    cyclePrevB.k11,
    lunarYear - 1,
    lunarYear
  );
  collectCycleMonths(
    cyclePrevB.k11,
    cycleCurrB.k11,
    lunarYear,
    lunarYear
  );

  descriptors.sort((a, b) => a.startJdn - b.startJdn);
  const frozen = Object.freeze(descriptors);
  lunarYearMonthsCache.set(lunarYear, frozen);
  return frozen;
}

/**
 * Đổi ngày Dương lịch (1900–2100) sang ngày Âm lịch Việt Nam (Hồ Ngọc Đức, UTC+7).
 */
export function solarToLunar(date: SolarDate): LunarDay {
  const jd = solarToJdn(date);
  return jdnToLunar(jd, date);
}

/**
 * Đổi từ JDN nguyên [2415021..2488434] sang ngày Âm lịch.
 */
export function jdnToLunar(jd: number, precomputedSolar?: SolarDate): LunarDay {
  const solarDate = precomputedSolar ?? jdnToSolar(jd);
  const k = findLunationIndexForJdn(jd);
  const monthStart = getNewMoonDayUtc7(k);
  const nextMonthStart = getNewMoonDayUtc7(k + 1);
  const monthLength = (nextMonthStart - monthStart) as 29 | 30;

  let m11A = getLunarMonth11Info(solarDate.year);
  let m11B = m11A;
  let lunarYear: number;

  if (m11A.startJdn >= monthStart) {
    lunarYear = solarDate.year;
    m11A = getLunarMonth11Info(solarDate.year - 1);
  } else {
    lunarYear = solarDate.year + 1;
    m11B = getLunarMonth11Info(solarDate.year + 1);
  }

  const day = jd - monthStart + 1;
  const diff = k - m11A.k11;
  let isLeapMonth = false;
  let month = diff + 11;

  if (m11B.k11 - m11A.k11 === 13) {
    const leapOffset = findLeapMonthOffset(m11A.k11, lunarYear);
    if (diff >= leapOffset) {
      month = diff + 10;
      if (diff === leapOffset) {
        isLeapMonth = true;
      }
    }
  }

  if (month > 12) {
    month -= 12;
  }
  if (month >= 11 && diff < 4) {
    lunarYear -= 1;
  }

  return {
    day,
    month,
    year: lunarYear,
    isLeapMonth,
    monthLength,
    jd,
    solarDate,
    yearPillar: yearPillar(lunarYear),
    monthPillar: lunarMonthPillar(lunarYear, month),
    dayPillar: dayPillarFromJdn(jd),
  };
}

/**
 * Đổi ngày Âm lịch Việt Nam về Dương lịch (kiểm tra nghiêm tháng nhuận không tồn tại,
 * ngày 30 của tháng thiếu 29 ngày, và biên Dương lịch 1900-01-01..2100-12-31).
 */
export function lunarToSolar(input: LunarDateInput): SolarDate {
  const { year, month, day, isLeapMonth = false } = input;

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    throw new RangeError('Ngày, tháng, năm Âm lịch phải là số nguyên.');
  }

  // Cho phép năm Âm 1899 ở bước tra bảng vì đầu tháng 1/1900 Dương lịch thuộc tháng 12/1899 Âm lịch;
  // sau đó kiểm biên chặt theo JDN Dương lịch [2415021..2488434].
  if (year < MIN_SUPPORTED_YEAR - 1 || year > MAX_SUPPORTED_YEAR) {
    throw new RangeError(
      `Năm Âm lịch ${year} nằm ngoài phạm vi hỗ trợ (${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR}).`
    );
  }

  if (month < 1 || month > 12) {
    throw new RangeError(`Tháng Âm lịch không hợp lệ: ${month}.`);
  }

  if (day < 1 || day > 30) {
    throw new RangeError(`Ngày Âm lịch phải từ 1 đến 30: ${day}.`);
  }

  const months = getLunarYearMonths(year);
  const matched = months.find(
    (m) => m.month === month && m.isLeapMonth === isLeapMonth
  );

  if (!matched) {
    if (isLeapMonth) {
      throw new RangeError(
        `Năm ${year} Âm lịch không có tháng ${month} nhuận.`
      );
    }
    throw new RangeError(
      `Không tìm thấy tháng ${month} năm ${year} Âm lịch.`
    );
  }

  if (day > matched.length) {
    throw new RangeError(
      `Tháng ${month}${isLeapMonth ? ' nhuận' : ''} năm ${year} Âm lịch chỉ có ${matched.length} ngày (không có ngày ${day}).`
    );
  }

  const targetJdn = matched.startJdn + day - 1;
  if (targetJdn < MIN_SUPPORTED_JDN || targetJdn > MAX_SUPPORTED_JDN) {
    throw new RangeError(
      `Ngày Âm lịch ${day}/${month}${isLeapMonth ? ' nhuận' : ''}/${year} nằm ngoài phạm vi Dương lịch 1900–2100.`
    );
  }

  return jdnToSolar(targetJdn);
}

/**
 * Định dạng ngày Âm lịch theo quy chuẩn `ngày/tháng/năm` (hoặc `ngày/tháng nhuận/năm`).
 */
export function formatLunarDate(
  lunar: Pick<LunarDay, 'day' | 'month' | 'year' | 'isLeapMonth'>
): string {
  const leapLabel = lunar.isLeapMonth ? ' nhuận' : '';
  return `${lunar.day}/${lunar.month}${leapLabel}/${lunar.year}`;
}

export { solarToJdnUnchecked };
