import { describe, expect, it } from 'vitest';
import { resolveSolarBirthToUtc } from '@/lib/engines/time';
import {
  ogQuerySchema,
  parseBirthSearchParams,
  parseHexagramSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';

describe('Xử lý Múi Giờ, DST Lịch Sử & Cảnh Báo Múi Giờ (time.ts)', () => {
  it('tính đúng DST mùa hè và giờ chuẩn mùa đông cho America/New_York qua Intl.DateTimeFormat', () => {
    const winter = resolveSolarBirthToUtc({
      date: { year: 2024, month: 1, day: 15 },
      time: { hour: 14, minute: 30 },
      place: { id: 'us-nyc', name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
    });
    expect(winter.tzOffsetMinutes).toBe(-300); // EST = UTC-5
    expect(winter.utcDate?.toISOString()).toBe('2024-01-15T19:30:00.000Z');

    const summer = resolveSolarBirthToUtc({
      date: { year: 2024, month: 7, day: 15 },
      time: { hour: 14, minute: 30 },
      place: { id: 'us-nyc', name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
    });
    expect(summer.tzOffsetMinutes).toBe(-240); // EDT = UTC-4
    expect(summer.utcDate?.toISOString()).toBe('2024-07-15T18:30:00.000Z');
  });

  it('tính đúng BST mùa hè và GMT mùa đông cho Europe/London', () => {
    const winter = resolveSolarBirthToUtc({
      date: { year: 2023, month: 12, day: 10 },
      time: { hour: 9, minute: 15 },
      place: { id: 'gb-lon', name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
    });
    expect(winter.tzOffsetMinutes).toBe(0);
    expect(winter.utcDate?.toISOString()).toBe('2023-12-10T09:15:00.000Z');

    const summer = resolveSolarBirthToUtc({
      date: { year: 2023, month: 6, day: 10 },
      time: { hour: 9, minute: 15 },
      place: { id: 'gb-lon', name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
    });
    expect(summer.tzOffsetMinutes).toBe(60);
    expect(summer.utcDate?.toISOString()).toBe('2023-06-10T08:15:00.000Z');
  });

  it('phát cảnh báo historic-timezone cho ngày sinh tại Việt Nam giai đoạn 1959–1975', () => {
    const vn1968 = resolveSolarBirthToUtc({
      date: { year: 1968, month: 5, day: 10 },
      time: { hour: 8, minute: 0 },
    });
    expect(vn1968.tzOffsetMinutes).toBe(420);
    expect(vn1968.warnings).toContain('historic-timezone');

    const vn1958 = resolveSolarBirthToUtc({
      date: { year: 1958, month: 12, day: 31 },
      time: { hour: 8, minute: 0 },
    });
    expect(vn1958.warnings).not.toContain('historic-timezone');

    const vn1976 = resolveSolarBirthToUtc({
      date: { year: 1976, month: 1, day: 1 },
      time: { hour: 8, minute: 0 },
    });
    expect(vn1976.warnings).not.toContain('historic-timezone');
  });
});

describe('Schema kiểm thực tham số URL bằng Zod (params.ts)', () => {
  it('trả status empty khi URL không có tham số', () => {
    const parsed = parseBirthSearchParams(new URLSearchParams(''));
    expect(parsed.status).toBe('empty');
  });

  it('parse đúng tham số Dương lịch và Âm lịch nhuận, hỗ trợ round-trip serialize', () => {
    const qs = serializeBirthSearchParams({
      date: { year: 2023, month: 2, day: 1 },
      calendar: 'lunar',
      isLeapMonth: true,
      time: { hour: 8, minute: 45 },
      gender: 'nu',
      tzOffsetMinutes: 420,
      placeId: 'vn-ha-noi',
    });

    const parsed = parseBirthSearchParams(new URLSearchParams(qs));
    expect(parsed.status).toBe('valid');
    if (parsed.status === 'valid') {
      expect(parsed.birthInput.calendar).toBe('lunar');
      expect(parsed.birthInput.isLeapMonth).toBe(true);
      expect(parsed.birthInput.time).toEqual({ hour: 8, minute: 45 });
      expect(parsed.birthInput.gender).toBe('nu');
      expect(parsed.birthInput.tzOffsetMinutes).toBe(420);
      expect(parsed.params.p).toBe('vn-ha-noi');
      // 1/2 nhuận/2023 Âm lịch = 2023-03-22 Dương lịch
      expect(parsed.resolvedSolarDate).toEqual({ year: 2023, month: 3, day: 22 });
    }
  });

  it('chấp nhận t=x cho trường hợp không rõ giờ sinh', () => {
    const parsed = parseBirthSearchParams({
      d: '2000-02-05',
      c: 's',
      t: 'x',
      g: 'nam',
    });
    expect(parsed.status).toBe('valid');
    if (parsed.status === 'valid') {
      expect(parsed.birthInput.time).toBeNull();
    }
  });

  it('trả thông báo thân thiện và không crash khi tham số sai định dạng hoặc ngày không tồn tại', () => {
    const badSolar = parseBirthSearchParams({ d: '2023-02-29', c: 's' });
    expect(badSolar.status).toBe('invalid');

    const badLunar30 = parseBirthSearchParams({ d: '2024-12-30', c: 'l' });
    expect(badLunar30.status).toBe('invalid');

    const badLeap = parseBirthSearchParams({ d: '2023-03-01', c: 'l', lp: '1' });
    expect(badLeap.status).toBe('invalid');

    const badTime = parseBirthSearchParams({ d: '2024-02-10', t: '2599' });
    expect(badTime.status).toBe('invalid');

    const badTz = parseBirthSearchParams({ d: '2024-02-10', tz: '9999' });
    expect(badTz.status).toBe('invalid');
  });

  it('kiểm thực mã quẻ q (6 chữ số 6..9)', () => {
    const valid = parseHexagramSearchParams(new URLSearchParams('q=787878'));
    expect(valid).toEqual({
      status: 'valid',
      q: '787878',
      lines: [7, 8, 7, 8, 7, 8],
    });

    const invalidDigit = parseHexagramSearchParams(new URLSearchParams('q=567896'));
    expect(invalidDigit.status).toBe('invalid');

    const invalidLen = parseHexagramSearchParams(new URLSearchParams('q=777'));
    expect(invalidLen.status).toBe('invalid');
  });

  it('kiểm thực ogQuerySchema chỉ nhận tool thuộc danh sách cho phép', () => {
    expect(ogQuerySchema.safeParse({ tool: 'tu-vi', d: '2000-02-05' }).success).toBe(
      true
    );
    expect(ogQuerySchema.safeParse({ tool: 'malicious-tool' }).success).toBe(
      false
    );
  });
});
