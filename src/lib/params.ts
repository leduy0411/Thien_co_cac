import { z } from 'zod';
import type {
  BirthInput,
  BirthTime,
  CalendarType,
  CoinLineValue,
  Gender,
  SolarDate,
} from '@/lib/engines/types';
import {
  DEFAULT_VN_TZ_OFFSET_MINUTES,
  formatIsoSolarDate,
  validateSolarDate,
} from '@/lib/engines/time';
import { lunarToSolar } from '@/lib/engines/lunar-calendar';

export const ALLOWED_SHARE_TOOLS = [
  'tu-vi',
  'bat-tu',
  'gieo-que',
  'lich-van-nien',
  'ban-do-sao',
  'hop-doi',
] as const;

export type ShareToolId = (typeof ALLOWED_SHARE_TOOLS)[number];

export const shareToolParamSchema = z.enum(ALLOWED_SHARE_TOOLS, {
  message: 'Công cụ chia sẻ không nằm trong danh sách cho phép.',
});

export const dateParamSchema = z
  .string({ message: 'Vui lòng cung cấp ngày (d) theo định dạng YYYY-MM-DD.' })
  .max(10, 'Tham số ngày (d) vượt quá độ dài cho phép.')
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tham số ngày (d) phải có định dạng YYYY-MM-DD.')
  .refine(
    (val) => {
      const y = Number.parseInt(val.slice(0, 4), 10);
      const m = Number.parseInt(val.slice(5, 7), 10);
      const d = Number.parseInt(val.slice(8, 10), 10);
      return y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31;
    },
    { message: 'Ngày (d) phải nằm trong phạm vi năm 1900–2100.' }
  );

export const calendarParamSchema = z
  .enum(['s', 'l'], {
    message: 'Tham số hệ lịch (c) chỉ nhận "s" (Dương lịch) hoặc "l" (Âm lịch).',
  })
  .default('s');

export const leapMonthParamSchema = z
  .literal('1', {
    message: 'Tham số tháng nhuận (lp) chỉ nhận giá trị "1".',
  })
  .optional();

export const timeParamSchema = z
  .string()
  .max(4, 'Tham số giờ sinh (t) vượt quá độ dài cho phép.')
  .refine(
    (val) => {
      if (val === 'x') {
        return true;
      }
      if (!/^\d{4}$/.test(val)) {
        return false;
      }
      const hh = Number.parseInt(val.slice(0, 2), 10);
      const mm = Number.parseInt(val.slice(2, 4), 10);
      return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
    },
    {
      message:
        'Tham số giờ sinh (t) phải có dạng HHmm (0000–2359) hoặc "x" nếu không rõ giờ.',
    }
  )
  .default('x');

export const genderParamSchema = z
  .enum(['nam', 'nu'], {
    message: 'Tham số giới tính (g) chỉ nhận "nam" hoặc "nu".',
  })
  .optional();

export const tzParamSchema = z
  .string()
  .max(5, 'Tham số múi giờ (tz) vượt quá độ dài cho phép.')
  .regex(
    /^[+-]?\d{1,4}$/,
    'Tham số múi giờ (tz) phải là số nguyên tính bằng phút (ví dụ 420 cho UTC+7).'
  )
  .transform((raw) => Number.parseInt(raw, 10))
  .refine((minutes) => minutes >= -720 && minutes <= 840, {
    message: 'Tham số múi giờ (tz) phải nằm trong khoảng từ -720 đến 840 phút.',
  })
  .default(DEFAULT_VN_TZ_OFFSET_MINUTES);

export const placeIdParamSchema = z
  .string()
  .min(1, 'Mã địa điểm (p) không được để trống.')
  .max(64, 'Mã địa điểm (p) không được vượt quá 64 ký tự.')
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'Mã địa điểm (p) chỉ được chứa chữ cái không dấu, chữ số, dấu gạch ngang hoặc gạch dưới.'
  )
  .optional();

export const hexagramCodeParamSchema = z
  .string({ message: 'Vui lòng cung cấp mã quẻ (q).' })
  .max(6, 'Mã quẻ (q) phải gồm đúng 6 chữ số.')
  .regex(
    /^[6-9]{6}$/,
    'Mã quẻ (q) phải gồm đúng 6 chữ số, mỗi chữ số từ 6 đến 9 (ví dụ 787878).'
  );

export const birthUrlSchema = z
  .object({
    d: dateParamSchema,
    c: calendarParamSchema,
    lp: leapMonthParamSchema,
    t: timeParamSchema,
    g: genderParamSchema,
    tz: tzParamSchema,
    p: placeIdParamSchema,
  })
  .superRefine((val, ctx) => {
    const year = Number.parseInt(val.d.slice(0, 4), 10);
    const month = Number.parseInt(val.d.slice(5, 7), 10);
    const day = Number.parseInt(val.d.slice(8, 10), 10);

    if (val.c === 's') {
      if (val.lp === '1') {
        ctx.addIssue({
          code: 'custom',
          path: ['lp'],
          message: 'Tham số tháng nhuận (lp=1) chỉ áp dụng khi chọn Âm lịch (c=l).',
        });
        return;
      }
      try {
        validateSolarDate({ year, month, day });
      } catch (err) {
        ctx.addIssue({
          code: 'custom',
          path: ['d'],
          message:
            err instanceof Error
              ? err.message
              : 'Ngày Dương lịch không hợp lệ (chỉ hỗ trợ 1900–2100).',
        });
      }
    } else {
      try {
        lunarToSolar({
          year,
          month,
          day,
          isLeapMonth: val.lp === '1',
        });
      } catch (err) {
        ctx.addIssue({
          code: 'custom',
          path: ['d'],
          message:
            err instanceof Error
              ? err.message
              : 'Ngày Âm lịch không hợp lệ hoặc không tồn tại.',
        });
      }
    }
  });

export type ParsedBirthUrlParams = z.infer<typeof birthUrlSchema>;

export const ogQuerySchema = z.object({
  tool: shareToolParamSchema,
  d: dateParamSchema.optional(),
  c: calendarParamSchema.optional(),
  lp: leapMonthParamSchema,
  t: timeParamSchema.optional(),
  g: genderParamSchema,
  tz: tzParamSchema.optional(),
  p: placeIdParamSchema,
  q: hexagramCodeParamSchema.optional(),
});

export type SearchParamsInput =
  | URLSearchParams
  | Readonly<Record<string, string | string[] | undefined>>;

const BIRTH_PARAM_KEYS = ['d', 'c', 'lp', 't', 'g', 'tz', 'p'] as const;

function extractRawRecord(
  source: SearchParamsInput
): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};

  if (source instanceof URLSearchParams) {
    for (const [key, value] of source.entries()) {
      if (!(key in out)) {
        out[key] = value.trim();
      }
    }
    return out;
  }

  for (const [key, rawVal] of Object.entries(source)) {
    if (Array.isArray(rawVal)) {
      out[key] = rawVal[0]?.trim();
    } else if (typeof rawVal === 'string') {
      out[key] = rawVal.trim();
    }
  }
  return out;
}

export function parseTimeParamToBirthTime(t: string): BirthTime | null {
  if (t === 'x') {
    return null;
  }
  return {
    hour: Number.parseInt(t.slice(0, 2), 10),
    minute: Number.parseInt(t.slice(2, 4), 10),
  };
}

export function formatBirthTimeToParam(time: BirthTime | null): string {
  if (time === null) {
    return 'x';
  }
  const hh = String(time.hour).padStart(2, '0');
  const mm = String(time.minute).padStart(2, '0');
  return `${hh}${mm}`;
}

export type BirthParamsParseResult =
  | { status: 'empty' }
  | {
      status: 'valid';
      params: ParsedBirthUrlParams;
      birthInput: BirthInput;
      resolvedSolarDate: SolarDate;
    }
  | {
      status: 'invalid';
      message: string;
      issues: Array<{ field: string; message: string }>;
    };

/**
 * Kiểm thực tham số ngày/giờ/nơi sinh từ URL an toàn, không bao giờ throw lỗi.
 */
export function parseBirthSearchParams(
  source: SearchParamsInput
): BirthParamsParseResult {
  const raw = extractRawRecord(source);

  const hasAnyBirthKey = BIRTH_PARAM_KEYS.some(
    (key) => raw[key] !== undefined
  );
  if (!hasAnyBirthKey) {
    return { status: 'empty' };
  }

  const candidate: Record<string, string | undefined> = {
    d: raw.d,
    c: raw.c || undefined,
    lp: raw.lp || undefined,
    t: raw.t || undefined,
    g: raw.g || undefined,
    tz: raw.tz || undefined,
    p: raw.p || undefined,
  };

  const result = birthUrlSchema.safeParse(candidate);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'query',
      message: issue.message,
    }));
    return {
      status: 'invalid',
      message:
        issues[0]?.message ??
        'Tham số đường dẫn không hợp lệ. Vui lòng kiểm tra lại ngày giờ nhập vào.',
      issues,
    };
  }

  const data = result.data;
  const rawDate: SolarDate = {
    year: Number.parseInt(data.d.slice(0, 4), 10),
    month: Number.parseInt(data.d.slice(5, 7), 10),
    day: Number.parseInt(data.d.slice(8, 10), 10),
  };

  const calendar: CalendarType = data.c === 'l' ? 'lunar' : 'solar';
  const isLeapMonth = data.lp === '1';
  const resolvedSolarDate: SolarDate =
    calendar === 'lunar'
      ? lunarToSolar({
          year: rawDate.year,
          month: rawDate.month,
          day: rawDate.day,
          isLeapMonth,
        })
      : rawDate;

  const birthInput: BirthInput = {
    date: rawDate,
    calendar,
    isLeapMonth,
    time: parseTimeParamToBirthTime(data.t),
    gender: data.g,
    tzOffsetMinutes: data.tz,
  };

  return {
    status: 'valid',
    params: data,
    birthInput,
    resolvedSolarDate,
  };
}

export interface SerializeBirthParamsOptions {
  date: SolarDate;
  calendar?: CalendarType;
  isLeapMonth?: boolean;
  time: BirthTime | null;
  gender?: Gender;
  tzOffsetMinutes?: number;
  placeId?: string;
}

/**
 * Tạo chuỗi query chuẩn hóa cho URL chia sẻ (`d`, `c`, `lp`, `t`, `g`, `tz`, `p`).
 */
export function serializeBirthSearchParams(
  options: SerializeBirthParamsOptions
): string {
  const sp = new URLSearchParams();
  sp.set('d', formatIsoSolarDate(options.date));

  const calendarCode = options.calendar === 'lunar' ? 'l' : 's';
  sp.set('c', calendarCode);

  if (calendarCode === 'l' && options.isLeapMonth) {
    sp.set('lp', '1');
  }

  sp.set('t', formatBirthTimeToParam(options.time));

  if (options.gender) {
    sp.set('g', options.gender);
  }

  const tz = options.tzOffsetMinutes ?? DEFAULT_VN_TZ_OFFSET_MINUTES;
  if (tz !== DEFAULT_VN_TZ_OFFSET_MINUTES) {
    sp.set('tz', String(tz));
  }

  if (options.placeId) {
    sp.set('p', options.placeId);
  }

  return sp.toString();
}

export type HexagramParamParseResult =
  | { status: 'empty' }
  | {
      status: 'valid';
      q: string;
      lines: [
        CoinLineValue,
        CoinLineValue,
        CoinLineValue,
        CoinLineValue,
        CoinLineValue,
        CoinLineValue,
      ];
    }
  | { status: 'invalid'; message: string };

/**
 * Kiểm thực tham số quẻ dịch `?q=787878` (6 chữ số, mỗi chữ số 6..9), không throw lỗi.
 */
export function parseHexagramSearchParams(
  source: SearchParamsInput
): HexagramParamParseResult {
  const raw = extractRawRecord(source);
  if (raw.q === undefined) {
    return { status: 'empty' };
  }

  const parsed = hexagramCodeParamSchema.safeParse(raw.q);
  if (!parsed.success) {
    return {
      status: 'invalid',
      message:
        parsed.error.issues[0]?.message ??
        'Mã quẻ chia sẻ không hợp lệ (cần 6 chữ số từ 6 đến 9).',
    };
  }

  const digits = Array.from(parsed.data, (ch) =>
    Number.parseInt(ch, 10)
  ) as [
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
    CoinLineValue,
  ];

  return {
    status: 'valid',
    q: parsed.data,
    lines: digits,
  };
}
