import type {
  BirthInput,
  ChartWarning,
  Gender,
  LateRatMode,
  SolarDate,
  TuViChart,
  TuViOptions,
  TuViPalace,
  TuViPatternMatch,
  TuViStarPlacement,
} from '@/lib/engines/types';
import {
  resolveSolarBirthToUtc,
  validateSolarDate,
} from '@/lib/engines/time';
import {
  DIA_CHI,
  getNapAmFromCanChi,
  hourBranchIndex,
  hourPillar,
  resolveDayAndHourPillars,
} from '@/lib/engines/can-chi';
import { resolveBattuYearAndMonthAtUtc } from '@/lib/engines/solar-terms';
import { jdnToLunar, lunarToSolar } from '@/lib/engines/lunar-calendar';

function posMod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

const PALACE_NAMES_ORDER: ReadonlyArray<{ id: string; name: string }> = [
  { id: 'menh', name: 'Mệnh' },
  { id: 'phu-mau', name: 'Phụ Mẫu' },
  { id: 'phuc-duc', name: 'Phúc Đức' },
  { id: 'dien-trach', name: 'Điền Trạch' },
  { id: 'quan-loc', name: 'Quan Lộc' },
  { id: 'no-boc', name: 'Nô Bộc' },
  { id: 'thien-di', name: 'Thiên Di' },
  { id: 'tat-ach', name: 'Tật Ách' },
  { id: 'tai-bach', name: 'Tài Bạch' },
  { id: 'tu-tuc', name: 'Tử Tức' },
  { id: 'phu-the', name: 'Phu Thê' },
  { id: 'huynh-de', name: 'Huynh Đệ' },
];

/**
 * Bảng Tứ Hóa mặc định theo truyền thống Tử Vi Việt Nam (có thể ghi đè qua TuViOptions.tuHoaTable).
 */
export const DEFAULT_TU_HOA_TABLE: NonNullable<TuViOptions['tuHoaTable']> = {
  0: { loc: 'liem-trinh', quyen: 'pha-quan', khoa: 'vu-khuc', ky: 'thai-duong' },
  1: { loc: 'thien-co', quyen: 'thien-luong', khoa: 'tu-vi', ky: 'thai-am' },
  2: { loc: 'thien-dong', quyen: 'thien-co', khoa: 'van-xuong', ky: 'liem-trinh' },
  3: { loc: 'thai-am', quyen: 'thien-dong', khoa: 'thien-co', ky: 'cu-mon' },
  4: { loc: 'tham-lang', quyen: 'thai-am', khoa: 'huu-bat', ky: 'thien-co' },
  5: { loc: 'vu-khuc', quyen: 'tham-lang', khoa: 'thien-luong', ky: 'van-khuc' },
  6: { loc: 'thai-duong', quyen: 'vu-khuc', khoa: 'thai-am', ky: 'thien-dong' },
  7: { loc: 'cu-mon', quyen: 'thai-duong', khoa: 'van-khuc', ky: 'van-xuong' },
  8: { loc: 'thien-luong', quyen: 'tu-vi', khoa: 'ta-phu', ky: 'vu-khuc' },
  9: { loc: 'pha-quan', quyen: 'cu-mon', khoa: 'thai-am', ky: 'tham-lang' },
};

export const DEFAULT_TU_VI_OPTIONS: Required<TuViOptions> = {
  tuanRule: 'standard-vn',
  trietRule: 'year-can-vn',
  tuHoaTable: DEFAULT_TU_HOA_TABLE,
  lateRatMode: 'next-day-at-23',
};

type BrightnessCode = 'M' | 'V' | 'Đ' | 'B' | 'H';

const MAJOR_STAR_META: Record<
  string,
  { name: string; nature: 'cat' | 'hung' | 'trung'; brightnessByChi: readonly BrightnessCode[] }
> = {
  'tu-vi': {
    name: 'Tử Vi',
    nature: 'cat',
    brightnessByChi: ['B', 'Đ', 'M', 'B', 'V', 'M', 'M', 'Đ', 'M', 'B', 'V', 'B'],
  },
  'thien-co': {
    name: 'Thiên Cơ',
    nature: 'cat',
    brightnessByChi: ['M', 'H', 'Đ', 'M', 'V', 'B', 'M', 'H', 'V', 'M', 'Đ', 'B'],
  },
  'thai-duong': {
    name: 'Thái Dương',
    nature: 'cat',
    brightnessByChi: ['H', 'H', 'V', 'M', 'V', 'V', 'M', 'Đ', 'B', 'H', 'H', 'H'],
  },
  'vu-khuc': {
    name: 'Vũ Khúc',
    nature: 'cat',
    brightnessByChi: ['V', 'M', 'Đ', 'H', 'M', 'B', 'V', 'M', 'Đ', 'V', 'M', 'B'],
  },
  'thien-dong': {
    name: 'Thiên Đồng',
    nature: 'cat',
    brightnessByChi: ['V', 'H', 'M', 'Đ', 'B', 'M', 'H', 'H', 'V', 'B', 'B', 'M'],
  },
  'liem-trinh': {
    name: 'Liêm Trinh',
    nature: 'trung',
    brightnessByChi: ['B', 'V', 'M', 'B', 'V', 'H', 'V', 'Đ', 'M', 'H', 'V', 'H'],
  },
  'thien-phu': {
    name: 'Thiên Phủ',
    nature: 'cat',
    brightnessByChi: ['M', 'M', 'M', 'B', 'M', 'Đ', 'V', 'M', 'Đ', 'B', 'M', 'V'],
  },
  'thai-am': {
    name: 'Thái Âm',
    nature: 'cat',
    brightnessByChi: ['M', 'Đ', 'H', 'H', 'H', 'H', 'H', 'B', 'V', 'M', 'M', 'M'],
  },
  'tham-lang': {
    name: 'Tham Lang',
    nature: 'trung',
    brightnessByChi: ['V', 'M', 'B', 'H', 'M', 'H', 'V', 'M', 'B', 'H', 'M', 'H'],
  },
  'cu-mon': {
    name: 'Cự Môn',
    nature: 'trung',
    brightnessByChi: ['V', 'H', 'M', 'M', 'H', 'B', 'V', 'H', 'M', 'M', 'H', 'Đ'],
  },
  'thien-tuong': {
    name: 'Thiên Tướng',
    nature: 'cat',
    brightnessByChi: ['V', 'Đ', 'M', 'H', 'V', 'Đ', 'V', 'Đ', 'M', 'H', 'Đ', 'Đ'],
  },
  'thien-luong': {
    name: 'Thiên Lương',
    nature: 'cat',
    brightnessByChi: ['V', 'Đ', 'M', 'M', 'V', 'H', 'M', 'Đ', 'B', 'H', 'V', 'H'],
  },
  'that-sat': {
    name: 'Thất Sát',
    nature: 'hung',
    brightnessByChi: ['M', 'Đ', 'M', 'H', 'V', 'B', 'M', 'Đ', 'M', 'B', 'V', 'B'],
  },
  'pha-quan': {
    name: 'Phá Quân',
    nature: 'hung',
    brightnessByChi: ['M', 'V', 'H', 'H', 'Đ', 'H', 'M', 'Đ', 'H', 'H', 'Đ', 'B'],
  },
};

export function getNapAmName(canIndex: number, chiIndex: number): string {
  return getNapAmFromCanChi(canIndex, chiIndex).name;
}

export function computeCucFromMenhCanChi(
  menhCanIndex: number,
  menhChiIndex: number
): { cucNumber: 2 | 3 | 4 | 5 | 6; cucName: string } {
  const { element } = getNapAmFromCanChi(menhCanIndex, menhChiIndex);
  switch (element) {
    case 'thuy':
      return { cucNumber: 2, cucName: 'Thủy Nhị Cục' };
    case 'moc':
      return { cucNumber: 3, cucName: 'Mộc Tam Cục' };
    case 'kim':
      return { cucNumber: 4, cucName: 'Kim Tứ Cục' };
    case 'tho':
      return { cucNumber: 5, cucName: 'Thổ Ngũ Cục' };
    case 'hoa':
      return { cucNumber: 6, cucName: 'Hỏa Lục Cục' };
  }
}

export function findTuViStarChiIndex(
  cucNumber: 2 | 3 | 4 | 5 | 6,
  lunarDayNumber: number
): number {
  const quotient = Math.ceil(lunarDayNumber / cucNumber);
  const remainderDiff = quotient * cucNumber - lunarDayNumber;
  const step =
    remainderDiff % 2 === 0
      ? quotient + remainderDiff
      : quotient - remainderDiff;
  // Cung Dần (chiIndex = 2) ứng với step = 1
  return posMod(2 + step - 1, 12);
}

function computeTuanPair(
  yearCanIndex: number,
  yearChiIndex: number,
  rule: NonNullable<TuViOptions['tuanRule']>
): [number, number] {
  if (rule === 'standard-vn') {
    const first = posMod(yearChiIndex - yearCanIndex + 10, 12);
    return [first, posMod(first + 1, 12)];
  }
  const first = posMod(yearChiIndex - yearCanIndex + 10, 12);
  return [first, posMod(first + 1, 12)];
}

function computeTrietPair(
  yearCanIndex: number,
  rule: NonNullable<TuViOptions['trietRule']>
): [number, number] {
  if (rule === 'year-can-vn') {
    const pairMod = posMod(yearCanIndex, 5);
    switch (pairMod) {
      case 0:
        return [8, 9]; // Giáp / Kỷ -> Thân, Dậu
      case 1:
        return [6, 7]; // Ất / Canh -> Ngọ, Mùi
      case 2:
        return [4, 5]; // Bính / Tân -> Thìn, Tỵ
      case 3:
        return [2, 3]; // Đinh / Nhâm -> Dần, Mão
      default:
        return [0, 1]; // Mậu / Quý -> Tý, Sửu
    }
  }
  return [8, 9];
}

function pushUniqueWarning(
  list: ChartWarning[],
  warning: ChartWarning
): void {
  if (!list.includes(warning)) {
    list.push(warning);
  }
}

/**
 * Lập Lá Số Tử Vi Đẩu Số theo cách phổ biến tại Việt Nam:
 * - Đổi năm tại mùng 1 Tết Âm lịch, đổi tháng tại Sóc (UTC+7).
 * - Ghi chú nếu sinh trong khoảng giữa Lập Xuân và Tết Âm lịch.
 * - Tuần / Triệt / Tứ Hóa cấu hình qua `TuViOptions` (không hard-code cứng).
 */
export function computeTuViChart(
  input: BirthInput,
  options?: TuViOptions
): TuViChart {
  const calendar = input.calendar ?? 'solar';
  const gender: Gender = input.gender ?? 'nam';
  const lateRatMode: LateRatMode =
    options?.lateRatMode ?? input.lateRatMode ?? DEFAULT_TU_VI_OPTIONS.lateRatMode;
  const tuanRule = options?.tuanRule ?? DEFAULT_TU_VI_OPTIONS.tuanRule;
  const trietRule = options?.trietRule ?? DEFAULT_TU_VI_OPTIONS.trietRule;
  const tuHoaTable = options?.tuHoaTable ?? DEFAULT_TU_VI_OPTIONS.tuHoaTable;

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

  const timeResolved = resolveSolarBirthToUtc({
    date: solarDate,
    time: input.time,
    tzOffsetMinutes: input.tzOffsetMinutes,
  });

  const warnings: ChartWarning[] = [...timeResolved.warnings];
  const notes: string[] = [];

  const effectiveTime = input.time ?? { hour: 0, minute: 0 };
  if (input.time === null) {
    notes.push(
      'Chưa rõ giờ sinh — hệ thống tạm lấy giờ Tý (00:00) để dựng lá số tham khảo.'
    );
  }

  const dayHour = resolveDayAndHourPillars(
    timeResolved.jdn,
    input.time,
    lateRatMode
  );
  for (const w of dayHour.warnings) {
    pushUniqueWarning(warnings, w);
  }

  // Ngày Âm lịch hiệu lực (nếu 23:00–23:59 ở chế độ next-day-at-23 thì sang ngày Âm kế tiếp)
  const lunarDay = jdnToLunar(dayHour.effectiveJdn);
  const resolvedHourPillar =
    dayHour.hourPillar ?? hourPillar(lunarDay.dayPillar.canIndex, 0);
  const hourChiIdx = hourBranchIndex(effectiveTime.hour);

  // Kiểm tra chéo với năm Lập Xuân (Bát Tự) để ghi chú nếu sinh giữa Lập Xuân và Tết
  const refUtc =
    timeResolved.utcDate ??
    new Date(
      Date.UTC(solarDate.year, solarDate.month - 1, solarDate.day, 12, 0, 0) -
        timeResolved.tzOffsetMinutes * 60_000
    );
  const battuYm = resolveBattuYearAndMonthAtUtc(refUtc);
  const betweenLapXuanAndTet = battuYm.solarTermYear !== lunarDay.year;

  if (betweenLapXuanAndTet) {
    notes.push(
      `Ngày sinh nằm giữa Lập Xuân và mùng 1 Tết: Tử Vi tính theo năm Âm lịch ${lunarDay.yearPillar.name} (${lunarDay.year}), khác với năm Tiết Khí Bát Tự ${battuYm.yearPillar.name}.`
    );
  }

  if (lunarDay.isLeapMonth) {
    notes.push(
      `Sinh vào tháng ${lunarDay.month} nhuận Âm lịch; phiên bản mặc định an cung và phụ tinh theo số tháng ${lunarDay.month}.`
    );
  }

  // 1. An cung Mệnh & cung Thân (khởi Dần = 2, đếm thuận tới tháng sinh, rồi nghịch/thuận theo giờ sinh)
  const monthPosChi = posMod(2 + (lunarDay.month - 1), 12);
  const menhChiIndex = posMod(monthPosChi - hourChiIdx, 12);
  const thanChiIndex = posMod(monthPosChi + hourChiIdx, 12);

  // 2. Thiên Can cung Mệnh theo Ngũ Hổ Độn năm Âm lịch -> Định Cục
  const yearCanIdx = lunarDay.yearPillar.canIndex;
  const yearChiIdx = lunarDay.yearPillar.chiIndex;
  const danCanIdx = posMod(yearCanIdx * 2 + 2, 10);
  const menhCanIdx = posMod(danCanIdx + posMod(menhChiIndex - 2, 12), 10);
  const { cucNumber, cucName } = computeCucFromMenhCanChi(
    menhCanIdx,
    menhChiIndex
  );

  // 3. Chiều Đại Hạn: Dương Nam / Âm Nữ thuận (+1); Âm Nam / Dương Nữ nghịch (-1)
  const isYangYear = yearCanIdx % 2 === 0;
  const isThuan =
    (isYangYear && gender === 'nam') || (!isYangYear && gender === 'nu');
  const direction: 'thuan' | 'nghich' = isThuan ? 'thuan' : 'nghich';

  // 4. An 14 Chính Tinh
  const tuViChi = findTuViStarChiIndex(cucNumber, lunarDay.day);
  const thienPhuChi = posMod(4 - tuViChi, 12);

  const majorPositions: Array<{ id: string; chi: number }> = [
    { id: 'tu-vi', chi: tuViChi },
    { id: 'thien-co', chi: posMod(tuViChi - 1, 12) },
    { id: 'thai-duong', chi: posMod(tuViChi - 3, 12) },
    { id: 'vu-khuc', chi: posMod(tuViChi - 4, 12) },
    { id: 'thien-dong', chi: posMod(tuViChi - 5, 12) },
    { id: 'liem-trinh', chi: posMod(tuViChi - 8, 12) },
    { id: 'thien-phu', chi: thienPhuChi },
    { id: 'thai-am', chi: posMod(thienPhuChi + 1, 12) },
    { id: 'tham-lang', chi: posMod(thienPhuChi + 2, 12) },
    { id: 'cu-mon', chi: posMod(thienPhuChi + 3, 12) },
    { id: 'thien-tuong', chi: posMod(thienPhuChi + 4, 12) },
    { id: 'thien-luong', chi: posMod(thienPhuChi + 5, 12) },
    { id: 'that-sat', chi: posMod(thienPhuChi + 6, 12) },
    { id: 'pha-quan', chi: posMod(thienPhuChi + 10, 12) },
  ];

  // 5. An Phụ Tinh cơ bản (Lộc Tồn, Kình-Đà, Tả-Hữu, Xương-Khúc, Khôi-Việt, Không-Kiếp, Hỏa-Linh)
  const locTonMap = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0] as const;
  const locTonChi = locTonMap[yearCanIdx];
  const kinhDuongChi = posMod(locTonChi + 1, 12);
  const daLaChi = posMod(locTonChi - 1, 12);

  const taPhuChi = posMod(4 + lunarDay.month - 1, 12);
  const huuBatChi = posMod(10 - (lunarDay.month - 1), 12);

  const vanXuongChi = posMod(10 - hourChiIdx, 12);
  const vanKhucChi = posMod(4 + hourChiIdx, 12);

  const khoiVietByCan: ReadonlyArray<[number, number]> = [
    [1, 7],   // Giáp
    [0, 8],   // Ất
    [11, 9],  // Bính
    [11, 9],  // Đinh
    [1, 7],   // Mậu
    [0, 8],   // Kỷ
    [1, 7],   // Canh
    [6, 2],   // Tân
    [3, 5],   // Nhâm
    [3, 5],   // Quý
  ];
  const [thienKhoiChi, thienVietChi] = khoiVietByCan[yearCanIdx];

  const diaKhongChi = posMod(11 - hourChiIdx, 12);
  const diaKiepChi = posMod(11 + hourChiIdx, 12);

  const hoaLinhBaseByChiMod4: ReadonlyArray<[number, number]> = [
    [2, 10], // Thân-Tý-Thìn (chi % 4 == 0)
    [3, 10], // Tỵ-Dậu-Sửu (chi % 4 == 1)
    [1, 3],  // Dần-Ngọ-Tuất (chi % 4 == 2)
    [9, 10], // Hợi-Mão-Mùi (chi % 4 == 3)
  ];
  const [hoaBase, linhBase] = hoaLinhBaseByChiMod4[yearChiIdx % 4];
  const hoaTinhChi = isThuan
    ? posMod(hoaBase + hourChiIdx, 12)
    : posMod(hoaBase - hourChiIdx, 12);
  const linhTinhChi = isThuan
    ? posMod(linhBase - hourChiIdx, 12)
    : posMod(linhBase + hourChiIdx, 12);

  const minorPlacements: Array<{
    id: string;
    name: string;
    chi: number;
    nature: 'cat' | 'hung' | 'trung';
  }> = [
    { id: 'loc-ton', name: 'Lộc Tồn', chi: locTonChi, nature: 'cat' },
    { id: 'kinh-duong', name: 'Kình Dương', chi: kinhDuongChi, nature: 'hung' },
    { id: 'da-la', name: 'Đà La', chi: daLaChi, nature: 'hung' },
    { id: 'ta-phu', name: 'Tả Phù', chi: taPhuChi, nature: 'cat' },
    { id: 'huu-bat', name: 'Hữu Bật', chi: huuBatChi, nature: 'cat' },
    { id: 'van-xuong', name: 'Văn Xương', chi: vanXuongChi, nature: 'cat' },
    { id: 'van-khuc', name: 'Văn Khúc', chi: vanKhucChi, nature: 'cat' },
    { id: 'thien-khoi', name: 'Thiên Khôi', chi: thienKhoiChi, nature: 'cat' },
    { id: 'thien-viet', name: 'Thiên Việt', chi: thienVietChi, nature: 'cat' },
    { id: 'dia-khong', name: 'Địa Không', chi: diaKhongChi, nature: 'hung' },
    { id: 'dia-kiep', name: 'Địa Kiếp', chi: diaKiepChi, nature: 'hung' },
    { id: 'hoa-tinh', name: 'Hỏa Tinh', chi: hoaTinhChi, nature: 'hung' },
    { id: 'linh-tinh', name: 'Linh Tinh', chi: linhTinhChi, nature: 'hung' },
  ];

  // 6. Tuần, Triệt, Tứ Hóa (tính theo TuViOptions)
  const [tuanA, tuanB] = computeTuanPair(yearCanIdx, yearChiIdx, tuanRule);
  const [trietA, trietB] = computeTrietPair(yearCanIdx, trietRule);
  const tuHoaForYear = tuHoaTable[yearCanIdx];

  const resolveTuHoaTag = (
    starId: string
  ): 'loc' | 'quyen' | 'khoa' | 'ky' | undefined => {
    if (!tuHoaForYear) {
      return undefined;
    }
    if (tuHoaForYear.loc === starId) return 'loc';
    if (tuHoaForYear.quyen === starId) return 'quyen';
    if (tuHoaForYear.khoa === starId) return 'khoa';
    if (tuHoaForYear.ky === starId) return 'ky';
    return undefined;
  };

  // Khởi Tiểu Hạn (Nam thuận, Nữ nghịch): Dần/Ngọ/Tuất -> Thìn(4); Thân/Tý/Thìn -> Tuất(10); Tỵ/Dậu/Sửu -> Mùi(7); Hợi/Mão/Mùi -> Sửu(1)
  const tieuHanStartByChiMod4 = [10, 7, 4, 1] as const;
  const tieuHanBase = tieuHanStartByChiMod4[yearChiIdx % 4];

  // Tạo 12 cung theo đúng thứ tự Địa Chi 0..11 (Tý..Hợi)
  const palaces: TuViPalace[] = [];
  for (let chi = 0; chi < 12; chi += 1) {
    const palaceOffset = posMod(chi - menhChiIndex, 12);
    const palaceMeta = PALACE_NAMES_ORDER[palaceOffset];

    const daiHanStep = isThuan
      ? posMod(chi - menhChiIndex, 12)
      : posMod(menhChiIndex - chi, 12);
    const daiHanAge = cucNumber + daiHanStep * 10;

    // Cung Tiểu Hạn tương ứng với tuổi năm sinh đặt tại cung mang Địa Chi tieuHanChi
    const tieuHanOffset =
      gender === 'nam'
        ? posMod(chi - tieuHanBase, 12)
        : posMod(tieuHanBase - chi, 12);
    const tieuHanChiIndex = posMod(yearChiIdx + tieuHanOffset, 12);

    const majorStars: TuViStarPlacement[] = majorPositions
      .filter((p) => p.chi === chi)
      .map((p) => {
        const meta = MAJOR_STAR_META[p.id];
        return {
          id: p.id,
          name: meta.name,
          kind: 'chinh-tinh',
          nature: meta.nature,
          brightness: meta.brightnessByChi[chi],
          tuHoa: resolveTuHoaTag(p.id),
        };
      });

    const minorStars: TuViStarPlacement[] = minorPlacements
      .filter((p) => p.chi === chi)
      .map((p) => ({
        id: p.id,
        name: p.name,
        kind: 'phu-tinh',
        nature: p.nature,
        tuHoa: resolveTuHoaTag(p.id),
      }));

    palaces.push({
      chiIndex: chi,
      chiName: DIA_CHI[chi],
      palaceId: palaceMeta.id,
      palaceName: palaceMeta.name,
      isThan: chi === thanChiIndex,
      majorStars,
      minorStars,
      daiHanAge,
      tieuHanChi: DIA_CHI[tieuHanChiIndex],
      hasTuan: chi === tuanA || chi === tuanB,
      hasTriet: chi === trietA || chi === trietB,
    });
  }

  // Bản Mệnh LUÔN lấy Nạp Âm của Can Chi năm sinh Âm lịch (lunarDay.yearPillar),
  // tách biệt hoàn toàn với Can Chi cung Mệnh (chỉ dùng để định Cục).
  const menhElementName = getNapAmName(
    lunarDay.yearPillar.canIndex,
    lunarDay.yearPillar.chiIndex
  );

  return {
    solarDate,
    lunarDay,
    gender,
    hourPillar: resolvedHourPillar,
    menhElementName,
    cucName,
    cucNumber,
    menhChiIndex,
    thanChiIndex,
    direction,
    betweenLapXuanAndTet,
    palaces,
    warnings,
    notes,
  };
}

/**
 * Trả về bảng độ sáng (M, V, Đ, B, H) qua 12 Địa Chi (0=Tý .. 11=Hợi) của một Chính Tinh.
 */
export function getMajorStarBrightnessByChi(
  starId: string
): readonly BrightnessCode[] | null {
  return MAJOR_STAR_META[starId]?.brightnessByChi ?? null;
}

/**
 * Nhận diện các Cách Cục cơ bản trong Tam Phương Tứ Chính của Cung Mệnh
 * (Mệnh, Tài Bạch, Quan Lộc và Xung Chiếu Thiên Di).
 */
export function detectTuViPatterns(chart: TuViChart): TuViPatternMatch[] {
  const menhIdx = chart.menhChiIndex;
  const tamHopIndices = [menhIdx, posMod(menhIdx + 4, 12), posMod(menhIdx + 8, 12)];
  const diIdx = posMod(menhIdx + 6, 12);
  const tuChinhIndices = [...tamHopIndices, diIdx];

  const starToPalaceLabel = new Map<string, string>();
  const tamHopStars = new Set<string>();
  const menhStars = new Set<string>();
  const diStars = new Set<string>();

  for (const idx of tuChinhIndices) {
    const palace = chart.palaces[idx];
    for (const s of palace.majorStars) {
      starToPalaceLabel.set(s.id, `${palace.palaceName} (${palace.chiName})`);
      if (idx === menhIdx) {
        menhStars.add(s.id);
      }
      if (idx === diIdx) {
        diStars.add(s.id);
      }
      if (tamHopIndices.includes(idx)) {
        tamHopStars.add(s.id);
      }
    }
  }

  const collectPalaces = (ids: readonly string[]): string[] => {
    const seen = new Set<string>();
    for (const id of ids) {
      const label = starToPalaceLabel.get(id);
      if (label) {
        seen.add(label);
      }
    }
    return Array.from(seen);
  };

  const hasAllInTamHop = (ids: readonly string[]) =>
    ids.every((id) => tamHopStars.has(id));
  const hasCountInTamHop = (ids: readonly string[], min: number) =>
    ids.filter((id) => tamHopStars.has(id)).length >= min;
  const hasCountInTuChinh = (ids: readonly string[], min: number) =>
    ids.filter((id) => starToPalaceLabel.has(id)).length >= min;

  const isVoChinhDieu = chart.palaces[menhIdx].majorStars.length === 0;

  const patterns: TuViPatternMatch[] = [
    {
      id: 'tu-phu-vu-tuong',
      name: 'Tử Phủ Vũ Tướng',
      matched: hasCountInTamHop(
        ['tu-vi', 'thien-phu', 'vu-khuc', 'thien-tuong'],
        3
      ),
      summary:
        'Tam hợp Mệnh – Tài – Quan hội quy bộ đế tinh và tài ấn (Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng), chủ khí độ điều hành và kỷ cương.',
      matchedPalaces: collectPalaces([
        'tu-vi',
        'thien-phu',
        'vu-khuc',
        'thien-tuong',
      ]),
    },
    {
      id: 'sat-pha-lang',
      name: 'Sát Phá Liêm Tham (Sát Phá Lang)',
      matched: hasAllInTamHop(['that-sat', 'pha-quan', 'tham-lang']),
      summary:
        'Tam hợp hội đủ bộ trúc la Thất Sát – Phá Quân – Tham Lang (thường kèm Liêm Trinh), chủ khai phá, biến chuyển mạnh và hành động quyết liệt.',
      matchedPalaces: collectPalaces([
        'that-sat',
        'pha-quan',
        'tham-lang',
        'liem-trinh',
      ]),
    },
    {
      id: 'co-nguyet-dong-luong',
      name: 'Cơ Nguyệt Đồng Lương',
      matched: hasCountInTamHop(
        ['thien-co', 'thai-am', 'thien-dong', 'thien-luong'],
        3
      ),
      summary:
        'Tam hợp hội bộ mưu lược – văn đoàn (Thiên Cơ, Thái Âm, Thiên Đồng, Thiên Lương), hợp công việc tham mưu, học thuật, quy trình và phúc ấm.',
      matchedPalaces: collectPalaces([
        'thien-co',
        'thai-am',
        'thien-dong',
        'thien-luong',
      ]),
    },
    {
      id: 'cu-nhat',
      name: 'Cự Nhật Đồng Lâm / Hội Chiếu',
      matched:
        hasAllInTamHop(['cu-mon', 'thai-duong']) ||
        (menhStars.has('cu-mon') && diStars.has('thai-duong')) ||
        (menhStars.has('thai-duong') && diStars.has('cu-mon')),
      summary:
        'Thái Dương chiếu sáng ám tinh Cự Môn trong Mệnh hoặc Tam Phương Tứ Chính, chuyển hóa khẩu tài thành lý lẽ sắc bén và danh tiếng.',
      matchedPalaces: collectPalaces(['cu-mon', 'thai-duong']),
    },
    {
      id: 'nhat-nguyet-hoi-chieu',
      name: 'Nhật Nguyệt Tịnh Minh / Hội Chiếu',
      matched: hasCountInTuChinh(['thai-duong', 'thai-am'], 2),
      summary:
        'Cung Mệnh quy tụ ánh sáng của cả Thái Dương lẫn Thái Âm trong Tam Phương Tứ Chính, chủ trí tuệ song hành lý tính và trực giác.',
      matchedPalaces: collectPalaces(['thai-duong', 'thai-am']),
    },
    {
      id: 'phu-tuong-trieu-vien',
      name: 'Phủ Tướng Triều Viên',
      matched:
        tamHopStars.has('thien-phu') && tamHopStars.has('thien-tuong'),
      summary:
        'Thiên Phủ (kho lộc) và Thiên Tướng (ấn tín) củng chiếu trong tam hợp Mệnh, chủ sự cẩn trọng, bền vững và trọng chữ tín.',
      matchedPalaces: collectPalaces(['thien-phu', 'thien-tuong']),
    },
    {
      id: 'menh-vo-chinh-dieu',
      name: 'Mệnh Vô Chính Diệu Đắc Chính Tinh Xung Chiếu',
      matched: isVoChinhDieu && diStars.size > 0,
      summary:
        'Cung Mệnh không có Chính Tinh tọa thủ, mượn ánh sáng Chính Tinh cung Thiên Di xung chiếu, chủ tính linh hoạt và khả năng thích ứng cao.',
      matchedPalaces:
        isVoChinhDieu && diStars.size > 0
          ? [`${chart.palaces[diIdx].palaceName} (${chart.palaces[diIdx].chiName})`]
          : [],
    },
  ];

  // Đưa các cách cục Khớp lên đầu danh sách để dễ quan sát
  return patterns.sort((a, b) => Number(b.matched) - Number(a.matched));
}
