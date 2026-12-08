import type { LateRatMode } from '@/lib/engines/types';

export interface TetGoldenCase {
  solarIso: string;
  expectedLunar: string;
  expectedYearCanChi: string;
}

export interface NewYearsEveGoldenCase {
  solarIso: string;
  expectedLunar: string;
  expectedYearCanChi: string;
}

export interface LeapMonthGoldenCase {
  solarIso: string;
  expectedDay: number;
  expectedMonth: number;
  expectedIsLeap: boolean;
}

export interface DayCanChiGoldenCase {
  solarIso: string;
  expectedJdn?: number;
  expectedDayCanChi: string;
}

export interface SolarTermGoldenCase {
  termId: string;
  termName: string;
  year: number;
  expectedUtcIsoMinute: string;
  toleranceMinutes: number;
}

export interface BattuLapXuanGoldenCase {
  solarIso: string;
  localTimeUtc7: { hour: number; minute: number };
  expectedYearCanChi: string;
  expectedMonthCanChi: string;
  expectedLunarFormatted: string;
  expectedLunarYearCanChi: string;
}

export interface RatHourGoldenCase {
  solarIso: string;
  time: { hour: number; minute: number };
  lateRatMode?: LateRatMode;
  expectedDayCanChi: string;
  expectedHourCanChi: string;
  expectAmbiguousWarning: boolean;
}

/** Mùng 1 Tết Âm lịch theo mục 5 */
export const TET_GOLDEN_CASES: readonly TetGoldenCase[] = [
  { solarIso: '1998-01-28', expectedLunar: '1/1/1998', expectedYearCanChi: 'Mậu Dần' },
  { solarIso: '1999-02-16', expectedLunar: '1/1/1999', expectedYearCanChi: 'Kỷ Mão' },
  { solarIso: '2000-02-05', expectedLunar: '1/1/2000', expectedYearCanChi: 'Canh Thìn' },
  { solarIso: '2020-01-25', expectedLunar: '1/1/2020', expectedYearCanChi: 'Canh Tý' },
  { solarIso: '2021-02-12', expectedLunar: '1/1/2021', expectedYearCanChi: 'Tân Sửu' },
  { solarIso: '2024-02-10', expectedLunar: '1/1/2024', expectedYearCanChi: 'Giáp Thìn' },
  { solarIso: '2025-01-29', expectedLunar: '1/1/2025', expectedYearCanChi: 'Ất Tỵ' },
  { solarIso: '2026-02-17', expectedLunar: '1/1/2026', expectedYearCanChi: 'Bính Ngọ' },
];

/** Giao thừa (vẫn thuộc năm Âm lịch cũ) theo mục 5 */
export const NEW_YEARS_EVE_GOLDEN_CASES: readonly NewYearsEveGoldenCase[] = [
  { solarIso: '2000-02-04', expectedLunar: '29/12/1999', expectedYearCanChi: 'Kỷ Mão' },
  { solarIso: '2024-02-09', expectedLunar: '30/12/2023', expectedYearCanChi: 'Quý Mão' },
  { solarIso: '2025-01-28', expectedLunar: '29/12/2024', expectedYearCanChi: 'Giáp Thìn' },
];

/** Tháng nhuận Âm lịch theo mục 5 */
export const LEAP_MONTH_GOLDEN_CASES: readonly LeapMonthGoldenCase[] = [
  { solarIso: '2020-05-22', expectedDay: 30, expectedMonth: 4, expectedIsLeap: false },
  { solarIso: '2020-05-23', expectedDay: 1, expectedMonth: 4, expectedIsLeap: true },
  { solarIso: '2023-03-21', expectedDay: 30, expectedMonth: 2, expectedIsLeap: false },
  { solarIso: '2023-03-22', expectedDay: 1, expectedMonth: 2, expectedIsLeap: true },
  { solarIso: '2025-07-24', expectedDay: 30, expectedMonth: 6, expectedIsLeap: false },
  { solarIso: '2025-07-25', expectedDay: 1, expectedMonth: 6, expectedIsLeap: true },
];

/** Can Chi ngày theo mục 5 */
export const DAY_CAN_CHI_GOLDEN_CASES: readonly DayCanChiGoldenCase[] = [
  { solarIso: '2000-01-01', expectedJdn: 2451545, expectedDayCanChi: 'Mậu Ngọ' },
  { solarIso: '2024-01-01', expectedDayCanChi: 'Giáp Tý' },
  { solarIso: '2024-02-10', expectedDayCanChi: 'Giáp Thìn' },
  { solarIso: '2025-01-29', expectedDayCanChi: 'Mậu Tuất' },
];

/** Thời điểm Tiết Khí theo UTC mục 5 */
export const SOLAR_TERM_GOLDEN_CASES: readonly SolarTermGoldenCase[] = [
  {
    termId: 'xuan-phan',
    termName: 'Xuân Phân',
    year: 2000,
    expectedUtcIsoMinute: '2000-03-20T07:35:00Z',
    toleranceMinutes: 5,
  },
  {
    termId: 'ha-chi',
    termName: 'Hạ Chí',
    year: 2021,
    expectedUtcIsoMinute: '2021-06-21T03:32:00Z',
    toleranceMinutes: 5,
  },
  {
    termId: 'dong-chi',
    termName: 'Đông Chí',
    year: 2023,
    expectedUtcIsoMinute: '2023-12-22T03:27:00Z',
    toleranceMinutes: 5,
  },
  {
    termId: 'lap-xuan',
    termName: 'Lập Xuân',
    year: 2024,
    expectedUtcIsoMinute: '2024-02-04T08:27:00Z',
    toleranceMinutes: 5,
  },
  {
    termId: 'lap-xuan',
    termName: 'Lập Xuân',
    year: 2025,
    expectedUtcIsoMinute: '2025-02-03T14:10:00Z',
    toleranceMinutes: 15,
  },
];

/** Bát Tự quanh điểm giao Lập Xuân (giờ UTC+7) & đối chiếu ngày Âm tương ứng theo mục 5 */
export const BATTU_LAP_XUAN_GOLDEN_CASES: readonly BattuLapXuanGoldenCase[] = [
  {
    solarIso: '2024-02-04',
    localTimeUtc7: { hour: 10, minute: 0 },
    expectedYearCanChi: 'Quý Mão',
    expectedMonthCanChi: 'Ất Sửu',
    expectedLunarFormatted: '25/12/2023',
    expectedLunarYearCanChi: 'Quý Mão',
  },
  {
    solarIso: '2024-02-04',
    localTimeUtc7: { hour: 16, minute: 0 },
    expectedYearCanChi: 'Giáp Thìn',
    expectedMonthCanChi: 'Bính Dần',
    expectedLunarFormatted: '25/12/2023',
    expectedLunarYearCanChi: 'Quý Mão',
  },
  {
    solarIso: '2025-02-03',
    localTimeUtc7: { hour: 20, minute: 0 },
    expectedYearCanChi: 'Giáp Thìn',
    expectedMonthCanChi: 'Đinh Sửu',
    expectedLunarFormatted: '6/1/2025',
    expectedLunarYearCanChi: 'Ất Tỵ',
  },
  {
    solarIso: '2025-02-03',
    localTimeUtc7: { hour: 22, minute: 30 },
    expectedYearCanChi: 'Ất Tỵ',
    expectedMonthCanChi: 'Mậu Dần',
    expectedLunarFormatted: '6/1/2025',
    expectedLunarYearCanChi: 'Ất Tỵ',
  },
];

/** Giờ Tý ngày 2000-01-01 theo mục 5 */
export const RAT_HOUR_GOLDEN_CASES: readonly RatHourGoldenCase[] = [
  {
    solarIso: '2000-01-01',
    time: { hour: 12, minute: 0 },
    expectedDayCanChi: 'Mậu Ngọ',
    expectedHourCanChi: 'Mậu Ngọ',
    expectAmbiguousWarning: false,
  },
  {
    solarIso: '2000-01-01',
    time: { hour: 0, minute: 30 },
    expectedDayCanChi: 'Mậu Ngọ',
    expectedHourCanChi: 'Nhâm Tý',
    expectAmbiguousWarning: false,
  },
  {
    solarIso: '2000-01-01',
    time: { hour: 23, minute: 30 },
    lateRatMode: 'next-day-at-23',
    expectedDayCanChi: 'Kỷ Mùi',
    expectedHourCanChi: 'Giáp Tý',
    expectAmbiguousWarning: true,
  },
  {
    solarIso: '2000-01-01',
    time: { hour: 23, minute: 30 },
    lateRatMode: 'same-day-until-24',
    expectedDayCanChi: 'Mậu Ngọ',
    expectedHourCanChi: 'Nhâm Tý',
    expectAmbiguousWarning: true,
  },
];

export const ROUND_TRIP_JDN_RANGE = {
  startJdn: 2415021, // 1900-01-01
  endJdn: 2488434,   // 2100-12-31
} as const;
