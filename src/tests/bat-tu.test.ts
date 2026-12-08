import { describe, expect, it } from 'vitest';
import {
  BATTU_LAP_XUAN_GOLDEN_CASES,
  RAT_HOUR_GOLDEN_CASES,
} from '@/tests/fixtures/lunar-golden';
import { parseIsoSolarDate } from '@/lib/engines/time';
import { computeBatTuChart } from '@/lib/engines/bat-tu-engine';

describe('Engine Bát Tự Tứ Trụ (bat-tu-engine.ts)', () => {
  it('khớp toàn bộ ca quanh điểm Lập Xuân 2024 và 2025 (UTC+7)', () => {
    for (const tc of BATTU_LAP_XUAN_GOLDEN_CASES) {
      const chart = computeBatTuChart({
        date: parseIsoSolarDate(tc.solarIso),
        calendar: 'solar',
        time: tc.localTimeUtc7,
        tzOffsetMinutes: 420,
      });

      expect(chart.yearPillar.name).toBe(tc.expectedYearCanChi);
      expect(chart.monthPillar.name).toBe(tc.expectedMonthCanChi);

      const totalElements = Object.values(chart.elementCount).reduce(
        (acc, v) => acc + v,
        0
      );
      expect(totalElements).toBe(8);
    }
  });

  it('xử lý chính xác Giờ Tý với hai chế độ lateRatMode và phát cảnh báo rat-hour-ambiguous', () => {
    for (const tc of RAT_HOUR_GOLDEN_CASES) {
      const chart = computeBatTuChart({
        date: parseIsoSolarDate(tc.solarIso),
        time: tc.time,
        lateRatMode: tc.lateRatMode,
      });

      expect(chart.dayPillar.name).toBe(tc.expectedDayCanChi);
      expect(chart.hourPillar?.name).toBe(tc.expectedHourCanChi);

      if (tc.expectAmbiguousWarning) {
        expect(chart.warnings).toContain('rat-hour-ambiguous');
      } else {
        expect(chart.warnings).not.toContain('rat-hour-ambiguous');
      }
    }
  });

  it('khi time = null trả hourPillar = null, tổng 6 hành và phát unknown-birth-time (+ near-term-boundary nếu rơi đúng ngày giao Tiết)', () => {
    // Ngày 2024-02-04 là ngày có Lập Xuân -> không rõ giờ sinh phải cảnh báo cả hai
    const onLapXuanDay = computeBatTuChart({
      date: { year: 2024, month: 2, day: 4 },
      time: null,
    });
    expect(onLapXuanDay.hourPillar).toBeNull();
    expect(onLapXuanDay.warnings).toContain('unknown-birth-time');
    expect(onLapXuanDay.warnings).toContain('near-term-boundary');

    const totalElements = Object.values(onLapXuanDay.elementCount).reduce(
      (acc, v) => acc + v,
      0
    );
    expect(totalElements).toBe(6);
  });

  it('hỗ trợ đầu vào Âm lịch (bao gồm tháng nhuận) và phát cảnh báo historic-timezone cho 1959–1975', () => {
    const chart1968 = computeBatTuChart({
      date: { year: 1968, month: 5, day: 10 },
      calendar: 'solar',
      time: { hour: 9, minute: 30 },
    });
    expect(chart1968.warnings).toContain('historic-timezone');

    // 1/2 nhuận/2023 Âm lịch = 2023-03-22 Dương lịch
    const leapLunarChart = computeBatTuChart({
      date: { year: 2023, month: 2, day: 1 },
      calendar: 'lunar',
      isLeapMonth: true,
      time: { hour: 10, minute: 0 },
    });
    expect(leapLunarChart.solarDate).toEqual({ year: 2023, month: 3, day: 22 });
  });
});
