import type {
  BirthTime,
  ChartWarning,
  PlaceInput,
  SolarDate,
} from '@/lib/engines/types';

export const MIN_SUPPORTED_YEAR = 1900;
export const MAX_SUPPORTED_YEAR = 2100;

/** JDN của 1900-01-01 (trưa UTC) */
export const MIN_SUPPORTED_JDN = 2415021;

/** JDN của 2100-12-31 (trưa UTC) */
export const MAX_SUPPORTED_JDN = 2488434;

/** Múi giờ mặc định Việt Nam: UTC+7 = +420 phút */
export const DEFAULT_VN_TZ_OFFSET_MINUTES = 420;

const dtfCache = new Map<string, Intl.DateTimeFormat>();

export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInGregorianMonth(year: number, month: number): number {
  switch (month) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isGregorianLeapYear(year) ? 29 : 28;
    default:
      throw new RangeError(`Tháng Dương lịch không hợp lệ: ${month}`);
  }
}

export function validateSolarDate(date: SolarDate): void {
  const { year, month, day } = date;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    throw new RangeError('Ngày, tháng, năm Dương lịch phải là số nguyên.');
  }
  if (year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    throw new RangeError(
      `Năm Dương lịch ${year} nằm ngoài phạm vi hỗ trợ (${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR}).`
    );
  }
  if (month < 1 || month > 12) {
    throw new RangeError(`Tháng Dương lịch không hợp lệ: ${month}.`);
  }
  const maxDay = daysInGregorianMonth(year, month);
  if (day < 1 || day > maxDay) {
    throw new RangeError(
      `Ngày Dương lịch không hợp lệ: ${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}.`
    );
  }
}

export function validateBirthTime(time: BirthTime): void {
  if (!Number.isInteger(time.hour) || !Number.isInteger(time.minute)) {
    throw new RangeError('Giờ và phút sinh phải là số nguyên.');
  }
  if (time.hour < 0 || time.hour > 23 || time.minute < 0 || time.minute > 59) {
    throw new RangeError(
      `Giờ sinh không hợp lệ: ${time.hour}:${String(time.minute).padStart(2, '0')}.`
    );
  }
}

export function parseIsoSolarDate(iso: string): SolarDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    throw new RangeError(`Định dạng ngày Dương lịch phải là YYYY-MM-DD: "${iso}".`);
  }
  const date: SolarDate = {
    year: Number.parseInt(match[1], 10),
    month: Number.parseInt(match[2], 10),
    day: Number.parseInt(match[3], 10),
  };
  validateSolarDate(date);
  return date;
}

export function formatIsoSolarDate(date: SolarDate): string {
  const y = String(date.year).padStart(4, '0');
  const m = String(date.month).padStart(2, '0');
  const d = String(date.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Công thức Gregorian -> JDN không kiểm biên (dùng nội bộ cho vùng đệm cuối 1899 / đầu 2101).
 */
export function solarToJdnUnchecked(date: SolarDate): number {
  const a = Math.floor((14 - date.month) / 12);
  const y = date.year + 4800 - a;
  const m = date.month + 12 * a - 3;
  return (
    date.day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * Đổi ngày Dương lịch (1900–2100) sang số nguyên Julian Day Number (ví dụ 2000-01-01 -> 2451545).
 */
export function solarToJdn(date: SolarDate): number {
  validateSolarDate(date);
  return solarToJdnUnchecked(date);
}

/**
 * Đổi JDN nguyên về ngày Dương lịch không kiểm biên (dùng nội bộ).
 */
export function jdnToSolarUnchecked(jd: number): SolarDate {
  const a = jd + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);

  return { year, month, day };
}

/**
 * Đổi JDN nguyên trong dải [2415021..2488434] (1900-01-01..2100-12-31) về ngày Dương lịch.
 */
export function jdnToSolar(jd: number): SolarDate {
  if (!Number.isInteger(jd)) {
    throw new RangeError(`JDN phải là số nguyên: ${jd}`);
  }
  if (jd < MIN_SUPPORTED_JDN || jd > MAX_SUPPORTED_JDN) {
    throw new RangeError(
      `JDN ${jd} nằm ngoài phạm vi 1900–2100 (${MIN_SUPPORTED_JDN}–${MAX_SUPPORTED_JDN}).`
    );
  }
  return jdnToSolarUnchecked(jd);
}

export function utcDateToJulianDay(utcDate: Date): number {
  return utcDate.getTime() / 86_400_000 + 2440587.5;
}

export function julianDayToUtcDate(julianDayUtc: number): Date {
  return new Date((julianDayUtc - 2440587.5) * 86_400_000);
}

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = dtfCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    dtfCache.set(timeZone, formatter);
  }
  return formatter;
}

/**
 * Tính độ lệch múi giờ (phút so với UTC, ví dụ UTC+7 = +420, EDT = -240, EST = -300)
 * của một mã IANA tại đúng thời điểm UTC `utcMs` thông qua Intl.DateTimeFormat.
 */
export function getIanaOffsetMinutesAtInstant(
  timeZone: string,
  utcMs: number
): number {
  const formatter = getFormatter(timeZone);
  const parts = formatter.formatToParts(new Date(utcMs));

  let year = 0;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;

  for (const part of parts) {
    switch (part.type) {
      case 'year':
        year = Number.parseInt(part.value, 10);
        break;
      case 'month':
        month = Number.parseInt(part.value, 10);
        break;
      case 'day':
        day = Number.parseInt(part.value, 10);
        break;
      case 'hour':
        hour = Number.parseInt(part.value, 10);
        if (hour === 24) {
          hour = 0;
        }
        break;
      case 'minute':
        minute = Number.parseInt(part.value, 10);
        break;
      case 'second':
        second = Number.parseInt(part.value, 10);
        break;
      default:
        break;
    }
  }

  const localWallAsUtcMs = Date.UTC(year, month - 1, day, hour, minute, second);
  const roundedUtcMs = Math.floor(utcMs / 1000) * 1000;
  return Math.round((localWallAsUtcMs - roundedUtcMs) / 60_000);
}

/**
 * Tính độ lệch múi giờ IANA (có DST lịch sử) tại đúng ngày và giờ địa phương.
 */
export function getIanaOffsetMinutesAtLocalTime(
  timeZone: string,
  date: SolarDate,
  time: BirthTime
): { utcDate: Date; tzOffsetMinutes: number } {
  const targetWallMs = Date.UTC(
    date.year,
    date.month - 1,
    date.day,
    time.hour,
    time.minute,
    0,
    0
  );

  // Lặp hội tụ 2 bước để xử lý chính xác thời điểm ngay sát ranh giới chuyển DST
  const offset1 = getIanaOffsetMinutesAtInstant(timeZone, targetWallMs);
  const guess1UtcMs = targetWallMs - offset1 * 60_000;

  const offset2 = getIanaOffsetMinutesAtInstant(timeZone, guess1UtcMs);
  const guess2UtcMs = targetWallMs - offset2 * 60_000;

  const finalOffset = getIanaOffsetMinutesAtInstant(timeZone, guess2UtcMs);
  const finalUtcMs = targetWallMs - finalOffset * 60_000;

  return {
    utcDate: new Date(finalUtcMs),
    tzOffsetMinutes: finalOffset,
  };
}

export function shouldEmitHistoricTimezoneWarning(
  solarYear: number,
  place?: PlaceInput | null,
  tzOffsetMinutes?: number
): boolean {
  if (solarYear < 1959 || solarYear > 1975) {
    return false;
  }
  if (place?.tz) {
    return place.tz === 'Asia/Ho_Chi_Minh' || place.tz === 'Asia/Saigon';
  }
  const effectiveOffset = tzOffsetMinutes ?? DEFAULT_VN_TZ_OFFSET_MINUTES;
  return effectiveOffset === 420 || effectiveOffset === 480;
}

export interface ResolvedBirthTimeUtc {
  utcDate: Date | null;
  tzOffsetMinutes: number;
  jdn: number;
  warnings: ChartWarning[];
}

/**
 * Chuẩn hóa ngày/giờ sinh Dương lịch sang UTC, xử lý DST qua Intl.DateTimeFormat
 * khi có `place.tz` và kiểm tra dải năm 1900–2100 cùng cảnh báo múi giờ lịch sử 1959–1975.
 */
export function resolveSolarBirthToUtc(params: {
  date: SolarDate;
  time: BirthTime | null;
  tzOffsetMinutes?: number;
  place?: PlaceInput | null;
}): ResolvedBirthTimeUtc {
  const { date, time, tzOffsetMinutes, place } = params;
  const jdn = solarToJdn(date);
  const warnings: ChartWarning[] = [];

  if (time !== null) {
    validateBirthTime(time);
  } else {
    warnings.push('unknown-birth-time');
  }

  let resolvedOffset: number;
  let utcDate: Date | null = null;

  if (place?.tz) {
    const probeTime: BirthTime = time ?? { hour: 12, minute: 0 };
    const resolved = getIanaOffsetMinutesAtLocalTime(place.tz, date, probeTime);
    resolvedOffset = resolved.tzOffsetMinutes;
    utcDate = time !== null ? resolved.utcDate : null;
  } else {
    resolvedOffset = tzOffsetMinutes ?? DEFAULT_VN_TZ_OFFSET_MINUTES;
    if (time !== null) {
      const wallMs = Date.UTC(
        date.year,
        date.month - 1,
        date.day,
        time.hour,
        time.minute,
        0,
        0
      );
      utcDate = new Date(wallMs - resolvedOffset * 60_000);
    }
  }

  if (shouldEmitHistoricTimezoneWarning(date.year, place, resolvedOffset)) {
    warnings.push('historic-timezone');
  }

  return {
    utcDate,
    tzOffsetMinutes: resolvedOffset,
    jdn,
    warnings,
  };
}
