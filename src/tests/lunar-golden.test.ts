import { describe, expect, it } from 'vitest';
import {
  BATTU_LAP_XUAN_GOLDEN_CASES,
  DAY_CAN_CHI_GOLDEN_CASES,
  LEAP_MONTH_GOLDEN_CASES,
  NEW_YEARS_EVE_GOLDEN_CASES,
  RAT_HOUR_GOLDEN_CASES,
  ROUND_TRIP_JDN_RANGE,
  SOLAR_TERM_GOLDEN_CASES,
  TET_GOLDEN_CASES,
} from '@/tests/fixtures/lunar-golden';
import {
  jdnToSolar,
  parseIsoSolarDate,
  resolveSolarBirthToUtc,
  solarToJdn,
} from '@/lib/engines/time';
import {
  batTuMonthPillar,
  dayPillarFromJdn,
  lunarMonthPillar,
  resolveDayAndHourPillars,
} from '@/lib/engines/can-chi';
import {
  getSolarTermById,
  getSolarTermsForYear,
  resolveBattuYearAndMonthAtUtc,
} from '@/lib/engines/solar-terms';
import {
  formatLunarDate,
  getLunarMajorTermsForYear,
  jdnToLunar,
  lunarToSolar,
  solarToLunar,
} from '@/lib/engines/lunar-calendar';

describe('Fixture chuẩn Lịch Âm, Tiết Khí & Can Chi (Mục 5)', () => {
  describe('Mùng 1 Tết Âm lịch', () => {
    for (const tc of TET_GOLDEN_CASES) {
      it(`${tc.solarIso} -> ${tc.expectedLunar} (${tc.expectedYearCanChi})`, () => {
        const solar = parseIsoSolarDate(tc.solarIso);
        const lunar = solarToLunar(solar);
        expect(formatLunarDate(lunar)).toBe(tc.expectedLunar);
        expect(lunar.yearPillar.name).toBe(tc.expectedYearCanChi);
      });
    }
  });

  describe('Giao thừa (vẫn thuộc năm Âm lịch cũ)', () => {
    for (const tc of NEW_YEARS_EVE_GOLDEN_CASES) {
      it(`${tc.solarIso} -> ${tc.expectedLunar} (${tc.expectedYearCanChi})`, () => {
        const solar = parseIsoSolarDate(tc.solarIso);
        const lunar = solarToLunar(solar);
        expect(formatLunarDate(lunar)).toBe(tc.expectedLunar);
        expect(lunar.yearPillar.name).toBe(tc.expectedYearCanChi);
      });
    }
  });

  describe('Tháng nhuận Âm lịch', () => {
    for (const tc of LEAP_MONTH_GOLDEN_CASES) {
      it(`${tc.solarIso} -> ${tc.expectedDay}/${tc.expectedMonth}${tc.expectedIsLeap ? ' nhuận' : ''}`, () => {
        const solar = parseIsoSolarDate(tc.solarIso);
        const lunar = solarToLunar(solar);
        expect(lunar.day).toBe(tc.expectedDay);
        expect(lunar.month).toBe(tc.expectedMonth);
        expect(lunar.isLeapMonth).toBe(tc.expectedIsLeap);
      });
    }
  });

  describe('Can Chi ngày', () => {
    for (const tc of DAY_CAN_CHI_GOLDEN_CASES) {
      it(`${tc.solarIso} -> ${tc.expectedDayCanChi}`, () => {
        const solar = parseIsoSolarDate(tc.solarIso);
        const jdn = solarToJdn(solar);
        if (tc.expectedJdn !== undefined) {
          expect(jdn).toBe(tc.expectedJdn);
        }
        expect(dayPillarFromJdn(jdn).name).toBe(tc.expectedDayCanChi);
      });
    }
  });

  describe('Tiết Khí (UTC)', () => {
    for (const tc of SOLAR_TERM_GOLDEN_CASES) {
      it(`${tc.termName} ${tc.year} khớp ${tc.expectedUtcIsoMinute} (±${tc.toleranceMinutes} phút)`, () => {
        const term = getSolarTermById(tc.year, tc.termId);
        const expectedMs = new Date(tc.expectedUtcIsoMinute).getTime();
        const diffMinutes = Math.abs(term.utcDate.getTime() - expectedMs) / 60_000;
        expect(diffMinutes).toBeLessThanOrEqual(tc.toleranceMinutes);
      });
    }
  });

  describe('Bát Tự quanh Lập Xuân (giờ UTC+7) & ngày Âm tương ứng', () => {
    for (const tc of BATTU_LAP_XUAN_GOLDEN_CASES) {
      it(`${tc.solarIso} ${String(tc.localTimeUtc7.hour).padStart(2, '0')}:${String(tc.localTimeUtc7.minute).padStart(2, '0')} -> ${tc.expectedYearCanChi} / ${tc.expectedMonthCanChi}`, () => {
        const solar = parseIsoSolarDate(tc.solarIso);
        const resolvedUtc = resolveSolarBirthToUtc({
          date: solar,
          time: tc.localTimeUtc7,
          tzOffsetMinutes: 420,
        });
        expect(resolvedUtc.utcDate).not.toBeNull();

        const battuYm = resolveBattuYearAndMonthAtUtc(resolvedUtc.utcDate!);
        expect(battuYm.yearPillar.name).toBe(tc.expectedYearCanChi);
        expect(battuYm.monthPillar.name).toBe(tc.expectedMonthCanChi);

        const lunar = solarToLunar(solar);
        expect(formatLunarDate(lunar)).toBe(tc.expectedLunarFormatted);
        expect(lunar.yearPillar.name).toBe(tc.expectedLunarYearCanChi);
      });
    }
  });

  describe('Giờ Tý ngày 2000-01-01 (trụ ngày / trụ giờ)', () => {
    for (const tc of RAT_HOUR_GOLDEN_CASES) {
      const modeLabel = tc.lateRatMode ?? 'default';
      it(`2000-01-01 ${String(tc.time.hour).padStart(2, '0')}:${String(tc.time.minute).padStart(2, '0')} (${modeLabel}) -> ${tc.expectedDayCanChi} / ${tc.expectedHourCanChi}`, () => {
        const jdn = solarToJdn(parseIsoSolarDate(tc.solarIso));
        const res = resolveDayAndHourPillars(jdn, tc.time, tc.lateRatMode);

        expect(res.dayPillar.name).toBe(tc.expectedDayCanChi);
        expect(res.hourPillar?.name).toBe(tc.expectedHourCanChi);

        if (tc.expectAmbiguousWarning) {
          expect(res.warnings).toContain('rat-hour-ambiguous');
        } else {
          expect(res.warnings).not.toContain('rat-hour-ambiguous');
        }
      });
    }
  });

  describe('Test tách biệt hai hàm can tháng: lunarMonthPillar vs batTuMonthPillar', () => {
    it('lunarMonthPillar tính theo năm và số tháng Âm lịch (1..12)', () => {
      // Năm Giáp Thìn 2024: tháng Giêng Âm = Bính Dần, tháng Chạp Âm = Đinh Sửu
      expect(lunarMonthPillar(2024, 1).name).toBe('Bính Dần');
      expect(lunarMonthPillar(2024, 12).name).toBe('Đinh Sửu');
      // Năm Ất Tỵ 2025: tháng Giêng Âm = Mậu Dần
      expect(lunarMonthPillar(2025, 1).name).toBe('Mậu Dần');
    });

    it('batTuMonthPillar tính theo Thiên Can năm Tiết Khí và thứ tự 12 Tiết', () => {
      // Ngày 2025-02-03 20:00 UTC+7 là mùng 6 tháng Giêng Âm Ất Tỵ (lunarMonthPillar -> Mậu Dần),
      // nhưng chưa qua Lập Xuân nên Bát Tự vẫn là năm Giáp (can = 0), tháng Sửu (order = 12) -> Đinh Sửu!
      expect(lunarMonthPillar(2025, 1).name).toBe('Mậu Dần');
      expect(batTuMonthPillar(0, 12).name).toBe('Đinh Sửu');
      // Sau Lập Xuân 2025: năm Ất (can = 1), tháng Dần (order = 1) -> Mậu Dần
      expect(batTuMonthPillar(1, 1).name).toBe('Mậu Dần');
    });
  });

  describe('Biên và lỗi', () => {
    it('1900-01-01 và 2100-12-31 hợp lệ', () => {
      const start = solarToLunar({ year: 1900, month: 1, day: 1 });
      expect(start.jd).toBe(2415021);

      const end = solarToLunar({ year: 2100, month: 12, day: 31 });
      expect(end.jd).toBe(2488434);
    });

    it('1899-12-31 và 2101-01-01 báo lỗi', () => {
      expect(() => solarToLunar({ year: 1899, month: 12, day: 31 })).toThrow(RangeError);
      expect(() => solarToLunar({ year: 2101, month: 1, day: 1 })).toThrow(RangeError);
      expect(() => jdnToSolar(2415020)).toThrow(RangeError);
      expect(() => jdnToSolar(2488435)).toThrow(RangeError);
    });

    it('Âm lịch 30/12/2024 báo lỗi (tháng Chạp Giáp Thìn chỉ có 29 ngày)', () => {
      expect(() =>
        lunarToSolar({ year: 2024, month: 12, day: 30, isLeapMonth: false })
      ).toThrow(RangeError);
    });

    it('Nhuận tháng 3 năm 2023 báo lỗi (năm Quý Mão 2023 nhuận tháng 2, không nhuận tháng 3)', () => {
      expect(() =>
        lunarToSolar({ year: 2023, month: 3, day: 1, isLeapMonth: true })
      ).toThrow(RangeError);
    });

    it('time = null cho trụ giờ null và phát cảnh báo unknown-birth-time', () => {
      const jdn = solarToJdn({ year: 2000, month: 1, day: 1 });
      const pillars = resolveDayAndHourPillars(jdn, null);
      expect(pillars.hourPillar).toBeNull();
      expect(pillars.warnings).toContain('unknown-birth-time');

      const utcRes = resolveSolarBirthToUtc({
        date: { year: 2000, month: 1, day: 1 },
        time: null,
      });
      expect(utcRes.utcDate).toBeNull();
      expect(utcRes.warnings).toContain('unknown-birth-time');
    });
  });

  describe('Round-trip toàn bộ dải 1900–2100 (73.414 ngày)', () => {
    it('lunarToSolar(solarToLunar(d)) trả đúng d với mọi jd từ 2415021 đến 2488434', () => {
      for (
        let jd = ROUND_TRIP_JDN_RANGE.startJdn;
        jd <= ROUND_TRIP_JDN_RANGE.endJdn;
        jd += 1
      ) {
        const expectedSolar = jdnToSolar(jd);
        const lunar = jdnToLunar(jd, expectedSolar);
        const roundTripped = lunarToSolar({
          year: lunar.year,
          month: lunar.month,
          day: lunar.day,
          isLeapMonth: lunar.isLeapMonth,
        });

        if (
          roundTripped.year !== expectedSolar.year ||
          roundTripped.month !== expectedSolar.month ||
          roundTripped.day !== expectedSolar.day
        ) {
          throw new Error(
            `Lỗi round-trip tại jd=${jd}: Dương ${expectedSolar.year}-${expectedSolar.month}-${expectedSolar.day} -> Âm ${formatLunarDate(lunar)} -> Dương ${roundTripped.year}-${roundTripped.month}-${roundTripped.day}`
          );
        }
      }
    }, 15_000);
  });

  describe('Kiểm tra chéo Trung khí giữa lunar-calendar.ts và solar-terms.ts (1900–2100)', () => {
    it('mọi Trung khí trong 1900–2100 lệch dưới 5 phút giữa hai module', () => {
      const discrepancies: string[] = [];

      for (let year = 1900; year <= 2100; year += 1) {
        const lunarMajorTerms = getLunarMajorTermsForYear(year);
        const solarTrungKhis = getSolarTermsForYear(year).filter(
          (t) => t.kind === 'trung-khi'
        );

        expect(lunarMajorTerms).toHaveLength(12);
        expect(solarTrungKhis).toHaveLength(12);

        for (const lunarTerm of lunarMajorTerms) {
          const matchingSolarTerm = solarTrungKhis.find(
            (t) => t.longitude === lunarTerm.longitude
          );
          expect(matchingSolarTerm).toBeDefined();

          const diffMinutes =
            Math.abs(
              lunarTerm.utcDate.getTime() - matchingSolarTerm!.utcDate.getTime()
            ) / 60_000;

          if (diffMinutes >= 5) {
            discrepancies.push(
              `Năm ${year} kinh độ ${lunarTerm.longitude}° (${matchingSolarTerm!.name}): lunar=${lunarTerm.utcDate.toISOString()} vs solar=${matchingSolarTerm!.utcDate.toISOString()} (lệch ${diffMinutes.toFixed(2)} phút)`
            );
          }
        }
      }

      expect(discrepancies, discrepancies.join('\n')).toEqual([]);
    });
  });
});
