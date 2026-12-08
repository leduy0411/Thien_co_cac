import { describe, expect, it } from 'vitest';
import { getAllPlaces } from '@/lib/west-data';
import {
  buildCanonicalWestPairSlug,
  getAllSigns,
  getAllWestCompatibilities,
  resolveWestPairSlug,
} from '@/lib/west-data';
import {
  computeAstroChart,
  computeAstronomicalMonthSnapshot,
  isPlanetRetrogradeAtUtc,
} from '@/lib/engines/astrology-engine';

describe('Dữ liệu Phương Tây & Địa điểm (places.json, signs-12.json, compatibility-west.json)', () => {
  it('places.json chứa đủ tỉnh/thành VN + ~100 thành phố quốc tế với mã IANA tz hợp lệ', () => {
    const places = getAllPlaces();
    expect(places.length).toBeGreaterThanOrEqual(130);

    const ids = new Set<string>();
    for (const p of places) {
      expect(p.id.length).toBeGreaterThan(2);
      expect(p.name.length).toBeGreaterThan(2);
      expect(p.lat).toBeGreaterThanOrEqual(-90);
      expect(p.lat).toBeLessThanOrEqual(90);
      expect(p.lon).toBeGreaterThanOrEqual(-180);
      expect(p.lon).toBeLessThanOrEqual(180);
      expect(() => new Intl.DateTimeFormat('en-US', { timeZone: p.tz })).not.toThrow();
      ids.add(p.id);
    }
    expect(ids.size).toBe(places.length);
  });

  it('signs-12.json đủ 12 cung hoàng đạo, compatibility-west.json đủ 78 cặp a <= b và redirect 308 cho b-a', () => {
    const signs = getAllSigns();
    expect(signs).toHaveLength(12);
    for (const s of signs) {
      expect(s.contentStatus).toBe('published');
    }

    const pairs = getAllWestCompatibilities();
    expect(pairs).toHaveLength(78);
    for (const p of pairs) {
      expect(p.indexA).toBeLessThanOrEqual(p.indexB);
      expect(p.contentStatus).toBe('draft');
    }

    expect(buildCanonicalWestPairSlug('leo', 'aries')).toBe('aries-leo');
    expect(resolveWestPairSlug('leo-aries')).toEqual({
      kind: 'redirect',
      canonicalPairSlug: 'aries-leo',
    });
    expect(resolveWestPairSlug('aries-leo').kind).toBe('ok');
  });
});

describe('Engine Chiêm Tinh Phương Tây (astrology-engine.ts)', () => {
  it('tính đủ 10 thiên thể, Ascendant, MC và 12 Nhà cho Whole Sign và Placidus', () => {
    const hanoi = { id: 'vn-ha-noi', name: 'Hà Nội', lat: 21.0285, lon: 105.8542, tz: 'Asia/Ho_Chi_Minh' };

    const wholeSignChart = computeAstroChart(
      {
        date: { year: 2000, month: 3, day: 20 },
        time: { hour: 14, minute: 36 }, // ngay sau Xuân Phân 2000-03-20T07:35:15Z -> Sun ~0° Aries
        place: hanoi,
      },
      { houseSystem: 'whole-sign' }
    );

    expect(wholeSignChart.planets).toHaveLength(10);
    expect(wholeSignChart.houses).toHaveLength(12);
    expect(wholeSignChart.ascendant).not.toBeNull();
    expect(wholeSignChart.midheaven).not.toBeNull();
    expect(wholeSignChart.houseSystem).toBe('whole-sign');

    const sun = wholeSignChart.planets.find((p) => p.id === 'sun')!;
    expect(sun.sign).toBe('aries');
    expect(sun.degreeInSign).toBeLessThan(0.5);

    const placidusChart = computeAstroChart(
      {
        date: { year: 2000, month: 3, day: 20 },
        time: { hour: 14, minute: 35 },
        place: hanoi,
      },
      { houseSystem: 'placidus' }
    );
    expect(placidusChart.houseSystem).toBe('placidus');
    expect(placidusChart.houses).toHaveLength(12);
  });

  it('tự động chuyển Placidus về Whole Sign kèm cờ highLatitudeFallback khi |lat| > 66°', () => {
    const tromso = { id: 'no-tromso', name: 'Tromsø', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo' };

    const arcticChart = computeAstroChart(
      {
        date: { year: 2024, month: 6, day: 21 },
        time: { hour: 12, minute: 0 },
        place: tromso,
      },
      { houseSystem: 'placidus' }
    );

    expect(arcticChart.requestedHouseSystem).toBe('placidus');
    expect(arcticChart.houseSystem).toBe('whole-sign');
    expect(arcticChart.highLatitudeFallback).toBe(true);
  });

  it('ẩn Rising và 12 Nhà khi thiếu nơi sinh hoặc thiếu giờ sinh', () => {
    const noPlace = computeAstroChart({
      date: { year: 2000, month: 3, day: 20 },
      time: { hour: 14, minute: 35 },
      place: null,
    });
    expect(noPlace.ascendant).toBeNull();
    expect(noPlace.midheaven).toBeNull();
    expect(noPlace.houses).toBeNull();
    expect(noPlace.houseSystem).toBeNull();
  });

  it('khi time = null kiểm tra 00:00 và 23:59 giờ địa phương, gắn possibleSigns và phát ambiguous-sign-unknown-time', () => {
    const hanoi = { id: 'vn-ha-noi', name: 'Hà Nội', lat: 21.0285, lon: 105.8542, tz: 'Asia/Ho_Chi_Minh' };
    // Ngày 2024-03-20 (giao giữa Song Ngư -> Bạch Dương của Mặt Trời hoặc Mặt Trăng đổi cung)
    const unknownTimeChart = computeAstroChart({
      date: { year: 2024, month: 3, day: 20 },
      time: null,
      place: hanoi,
    });

    expect(unknownTimeChart.ascendant).toBeNull();
    expect(unknownTimeChart.houses).toBeNull();
    expect(unknownTimeChart.warnings).toContain('unknown-birth-time');
    expect(unknownTimeChart.warnings).toContain('ambiguous-sign-unknown-time');

    const sun = unknownTimeChart.planets.find((p) => p.id === 'sun')!;
    expect(sun.possibleSigns).toEqual(['pisces', 'aries']);
  });

  it('xác định chính xác Sao Thủy nghịch hành tháng 4/2024 và Lịch Thiên Văn', () => {
    // Mercury retrograde from 2024-04-01 to 2024-04-25
    expect(isPlanetRetrogradeAtUtc('mercury', new Date('2024-04-15T12:00:00Z'))).toBe(true);
    expect(isPlanetRetrogradeAtUtc('mercury', new Date('2024-05-15T12:00:00Z'))).toBe(false);

    const snap = computeAstronomicalMonthSnapshot(2024, 4);
    expect(snap.retrogradePlanetsMidMonth).toContain('mercury');
    expect(snap.moonQuarters.length).toBeGreaterThanOrEqual(3);
  });
});
