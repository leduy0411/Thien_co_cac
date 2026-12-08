import type {
  BatTuChart,
  BirthInput,
  CanChiPillar,
  ChartWarning,
  LateRatMode,
  NguHanh,
  SolarDate,
} from '@/lib/engines/types';
import {
  resolveSolarBirthToUtc,
  validateSolarDate,
} from '@/lib/engines/time';
import { resolveDayAndHourPillars } from '@/lib/engines/can-chi';
import { resolveBattuYearAndMonthAtUtc } from '@/lib/engines/solar-terms';
import { lunarToSolar, solarToLunar } from '@/lib/engines/lunar-calendar';

function pushUniqueWarning(
  list: ChartWarning[],
  warning: ChartWarning
): void {
  if (!list.includes(warning)) {
    list.push(warning);
  }
}

export function countPillarElements(
  pillars: ReadonlyArray<CanChiPillar | null>
): Record<NguHanh, number> {
  const counts: Record<NguHanh, number> = {
    kim: 0,
    moc: 0,
    thuy: 0,
    hoa: 0,
    tho: 0,
  };

  for (const pillar of pillars) {
    if (!pillar) {
      continue;
    }
    counts[pillar.canElement] += 1;
    counts[pillar.chiElement] += 1;
  }

  return counts;
}

/**
 * Tính lá số Bát Tự Tứ Trụ:
 * - Trụ Năm đổi tại điểm Lập Xuân (315°).
 * - Trụ Tháng đổi tại 12 Tiết, can tháng Dần = (canNăm * 2 + 2) % 10.
 * - Trụ Ngày & Trụ Giờ xử lý chế độ Giờ Tý (`lateRatMode`) và trường hợp không rõ giờ sinh (`time = null`).
 * - Thống kê cân bằng 5 hành (`elementCount`) và phát đầy đủ cảnh báo `ChartWarning`.
 */
export function computeBatTuChart(input: BirthInput): BatTuChart {
  const calendar = input.calendar ?? 'solar';
  const lateRatMode: LateRatMode = input.lateRatMode ?? 'next-day-at-23';

  const solarDate: SolarDate =
    calendar === 'lunar'
      ? lunarToSolar({
          year: input.date.year,
          month: input.date.month,
          day: input.date.day,
          isLeapMonth: Boolean(input.isLeapMonth),
        })
      : (() => {
          validateSolarDate(input.date);
          return input.date;
        })();

  const lunarDay = solarToLunar(solarDate);
  const timeResolved = resolveSolarBirthToUtc({
    date: solarDate,
    time: input.time,
    tzOffsetMinutes: input.tzOffsetMinutes,
    place: input.place,
  });

  const warnings: ChartWarning[] = [];
  for (const w of timeResolved.warnings) {
    pushUniqueWarning(warnings, w);
  }

  // Khi biết rõ giờ sinh: xét Tiết Khí tại đúng thời điểm UTC.
  // Khi không rõ giờ sinh: lấy 12:00 trưa địa phương làm mốc tham chiếu và kiểm tra xem
  // trong ngày hôm đó (00:00..23:59 địa phương) có điểm chuyển Tiết nào diễn ra không.
  let battuYm;
  if (timeResolved.utcDate !== null) {
    battuYm = resolveBattuYearAndMonthAtUtc(timeResolved.utcDate);
    if (battuYm.isNearTermBoundary) {
      pushUniqueWarning(warnings, 'near-term-boundary');
    }
  } else {
    const startOfDayUtcMs =
      Date.UTC(solarDate.year, solarDate.month - 1, solarDate.day, 0, 0, 0) -
      timeResolved.tzOffsetMinutes * 60_000;
    const noonUtcMs = startOfDayUtcMs + 12 * 3600_000;
    const endOfDayUtcMs = startOfDayUtcMs + (23 * 3600 + 59 * 60) * 1000;

    const atStart = resolveBattuYearAndMonthAtUtc(new Date(startOfDayUtcMs));
    const atNoon = resolveBattuYearAndMonthAtUtc(new Date(noonUtcMs));
    const atEnd = resolveBattuYearAndMonthAtUtc(new Date(endOfDayUtcMs));

    battuYm = atNoon;
    if (
      atStart.activeTiet.id !== atEnd.activeTiet.id ||
      atStart.solarTermYear !== atEnd.solarTermYear
    ) {
      pushUniqueWarning(warnings, 'near-term-boundary');
    }
  }

  const dayHour = resolveDayAndHourPillars(
    lunarDay.jd,
    input.time,
    lateRatMode
  );

  for (const w of dayHour.warnings) {
    pushUniqueWarning(warnings, w);
  }

  const elementCount = countPillarElements([
    battuYm.yearPillar,
    battuYm.monthPillar,
    dayHour.dayPillar,
    dayHour.hourPillar,
  ]);

  return {
    solarDate,
    lunarDay,
    utcDate: timeResolved.utcDate,
    tzOffsetMinutes: timeResolved.tzOffsetMinutes,
    lateRatMode,
    solarTermYear: battuYm.solarTermYear,
    activeSolarTerm: battuYm.activeTiet,
    yearPillar: battuYm.yearPillar,
    monthPillar: battuYm.monthPillar,
    dayPillar: dayHour.dayPillar,
    hourPillar: dayHour.hourPillar,
    elementCount,
    warnings,
  };
}
