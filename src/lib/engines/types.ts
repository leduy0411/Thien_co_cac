/**
 * Nguồn kiểu dữ liệu duy nhất cho toàn bộ các engine lịch pháp và huyền học Phương Đông.
 */

export type ChartWarning =
  | 'unknown-birth-time'
  | 'near-term-boundary'
  | 'historic-timezone'
  | 'rat-hour-ambiguous';

export type CalendarType = 'solar' | 'lunar';

export type Gender = 'nam' | 'nu';

export type LateRatMode = 'next-day-at-23' | 'same-day-until-24';

export type NguHanh = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export type Polarity = 'duong' | 'am';

export interface SolarDate {
  year: number;
  month: number;
  day: number;
}

export interface LunarDateInput {
  year: number;
  month: number;
  day: number;
  isLeapMonth?: boolean;
}

export interface BirthTime {
  hour: number;
  minute: number;
}

export interface BirthInput {
  date: SolarDate;
  calendar?: CalendarType;
  isLeapMonth?: boolean;
  time: BirthTime | null;
  gender?: Gender;
  /** Độ lệch phút so với UTC (mặc định 420 = UTC+7) */
  tzOffsetMinutes?: number;
  lateRatMode?: LateRatMode;
}

export interface CanChiPillar {
  canIndex: number;
  chiIndex: number;
  can: string;
  chi: string;
  name: string;
  canElement: NguHanh;
  chiElement: NguHanh;
  polarity: Polarity;
}

export interface LunarDay {
  day: number;
  month: number;
  year: number;
  isLeapMonth: boolean;
  monthLength: 29 | 30;
  /** Julian Day Number nguyên tại trưa UTC của ngày Dương tương ứng */
  jd: number;
  solarDate: SolarDate;
  yearPillar: CanChiPillar;
  monthPillar: CanChiPillar;
  dayPillar: CanChiPillar;
}

export type SolarTermKind = 'tiet' | 'trung-khi';

export interface SolarTerm {
  id: string;
  name: string;
  /** Kinh độ hoàng đạo Mặt Trời [0..345], bội số của 15° */
  longitude: number;
  kind: SolarTermKind;
  /** Thứ tự tháng Tiết Khí 1..12 (1 = Dần / Lập Xuân .. 12 = Sửu / Tiểu Hàn) */
  tietMonthOrder: number;
  utcDate: Date;
  utcIso: string;
  julianDayUtc: number;
  year: number;
}

export interface BatTuChart {
  solarDate: SolarDate;
  lunarDay: LunarDay;
  utcDate: Date | null;
  tzOffsetMinutes: number;
  lateRatMode: LateRatMode;
  solarTermYear: number;
  activeSolarTerm: SolarTerm;
  yearPillar: CanChiPillar;
  monthPillar: CanChiPillar;
  dayPillar: CanChiPillar;
  hourPillar: CanChiPillar | null;
  elementCount: Record<NguHanh, number>;
  warnings: ChartWarning[];
}

export interface TuViOptions {
  tuanRule?: 'standard-vn';
  trietRule?: 'year-can-vn';
  tuHoaTable?: Record<
    number,
    {
      loc: string;
      quyen: string;
      khoa: string;
      ky: string;
    }
  >;
  lateRatMode?: LateRatMode;
}

export interface TuViStarPlacement {
  id: string;
  name: string;
  kind: 'chinh-tinh' | 'phu-tinh';
  nature?: 'cat' | 'hung' | 'trung';
  brightness?: 'M' | 'V' | 'Đ' | 'B' | 'H';
  tuHoa?: 'loc' | 'quyen' | 'khoa' | 'ky';
}

export interface TuViPalace {
  chiIndex: number;
  chiName: string;
  palaceId: string;
  palaceName: string;
  isThan: boolean;
  majorStars: TuViStarPlacement[];
  minorStars: TuViStarPlacement[];
  daiHanAge: number;
  tieuHanChi: string;
  hasTuan: boolean;
  hasTriet: boolean;
}

export interface TuViChart {
  solarDate: SolarDate;
  lunarDay: LunarDay;
  gender: Gender;
  hourPillar: CanChiPillar;
  menhElementName: string;
  cucName: string;
  cucNumber: 2 | 3 | 4 | 5 | 6;
  menhChiIndex: number;
  thanChiIndex: number;
  direction: 'thuan' | 'nghich';
  betweenLapXuanAndTet: boolean;
  palaces: TuViPalace[];
  warnings: ChartWarning[];
  notes: string[];
}

export interface TuViPatternMatch {
  id: string;
  name: string;
  matched: boolean;
  summary: string;
  matchedPalaces: string[];
}

export type CoinLineValue = 6 | 7 | 8 | 9;

export interface BatQuaiLine {
  position: 1 | 2 | 3 | 4 | 5 | 6;
  value: CoinLineValue;
  polarity: Polarity;
  isMoving: boolean;
  coins?: [2 | 3, 2 | 3, 2 | 3];
}

export interface BatQuaiResult {
  /** Mã 6 chữ số từ hào 1 (đầu chuỗi) đến hào 6 (cuối chuỗi), mỗi chữ số 6..9 */
  code: string;
  lines: [
    BatQuaiLine,
    BatQuaiLine,
    BatQuaiLine,
    BatQuaiLine,
    BatQuaiLine,
    BatQuaiLine,
  ];
  primaryNumber: number;
  nuclearNumber: number;
  changedNumber: number | null;
  movingPositions: Array<1 | 2 | 3 | 4 | 5 | 6>;
}
