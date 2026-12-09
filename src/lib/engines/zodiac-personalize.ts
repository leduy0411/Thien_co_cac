import type {
  CalendarType,
  Gender,
  LunarDay,
  NguHanh,
  SolarDate,
} from '@/lib/engines/types';
import { DIA_CHI, getNapAmFromCanChi } from '@/lib/engines/can-chi';
import {
  formatLunarDate,
  lunarToSolar,
  solarToLunar,
} from '@/lib/engines/lunar-calendar';
import { validateSolarDate } from '@/lib/engines/time';

export const CHI_SLUGS_BY_INDEX = [
  'ty',
  'suu',
  'dan',
  'mao',
  'thin',
  'ti',
  'ngo',
  'mui',
  'than',
  'dau',
  'tuat',
  'hoi',
] as const;

export interface CungPhiResult {
  kuaNumber: 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;
  cungName: string;
  element: NguHanh;
  elementName: string;
  group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
  goodDirections: {
    sinhKhi: string;
    thienY: string;
    dienNien: string;
    phucVi: string;
  };
  avoidDirections: string[];
}

const CUNG_PHI_TABLE: Record<1 | 2 | 3 | 4 | 6 | 7 | 8 | 9, CungPhiResult> = {
  1: {
    kuaNumber: 1,
    cungName: 'Khảm',
    element: 'thuy',
    elementName: 'Hành Thủy',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Đông Nam',
      thienY: 'Đông',
      dienNien: 'Nam',
      phucVi: 'Bắc',
    },
    avoidDirections: ['Tây Nam', 'Đông Bắc', 'Tây Bắc', 'Tây'],
  },
  2: {
    kuaNumber: 2,
    cungName: 'Khôn',
    element: 'tho',
    elementName: 'Hành Thổ',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Đông Bắc',
      thienY: 'Tây',
      dienNien: 'Tây Bắc',
      phucVi: 'Tây Nam',
    },
    avoidDirections: ['Bắc', 'Đông Nam', 'Đông', 'Nam'],
  },
  3: {
    kuaNumber: 3,
    cungName: 'Chấn',
    element: 'moc',
    elementName: 'Hành Mộc',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Nam',
      thienY: 'Bắc',
      dienNien: 'Đông Nam',
      phucVi: 'Đông',
    },
    avoidDirections: ['Tây', 'Tây Bắc', 'Đông Bắc', 'Tây Nam'],
  },
  4: {
    kuaNumber: 4,
    cungName: 'Tốn',
    element: 'moc',
    elementName: 'Hành Mộc',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Bắc',
      thienY: 'Nam',
      dienNien: 'Đông',
      phucVi: 'Đông Nam',
    },
    avoidDirections: ['Đông Bắc', 'Tây Nam', 'Tây', 'Tây Bắc'],
  },
  6: {
    kuaNumber: 6,
    cungName: 'Càn',
    element: 'kim',
    elementName: 'Hành Kim',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Tây',
      thienY: 'Đông Bắc',
      dienNien: 'Tây Nam',
      phucVi: 'Tây Bắc',
    },
    avoidDirections: ['Nam', 'Đông', 'Bắc', 'Đông Nam'],
  },
  7: {
    kuaNumber: 7,
    cungName: 'Đoài',
    element: 'kim',
    elementName: 'Hành Kim',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Tây Bắc',
      thienY: 'Tây Nam',
      dienNien: 'Đông Bắc',
      phucVi: 'Tây',
    },
    avoidDirections: ['Đông', 'Nam', 'Đông Nam', 'Bắc'],
  },
  8: {
    kuaNumber: 8,
    cungName: 'Cấn',
    element: 'tho',
    elementName: 'Hành Thổ',
    group: 'Tây Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Tây Nam',
      thienY: 'Tây Bắc',
      dienNien: 'Tây',
      phucVi: 'Đông Bắc',
    },
    avoidDirections: ['Đông Nam', 'Bắc', 'Nam', 'Đông'],
  },
  9: {
    kuaNumber: 9,
    cungName: 'Ly',
    element: 'hoa',
    elementName: 'Hành Hỏa',
    group: 'Đông Tứ Mệnh',
    goodDirections: {
      sinhKhi: 'Đông',
      thienY: 'Đông Nam',
      dienNien: 'Bắc',
      phucVi: 'Nam',
    },
    avoidDirections: ['Tây Bắc', 'Tây', 'Tây Nam', 'Đông Bắc'],
  },
};

/**
 * Tính Cung Phi Bát Trạch theo năm Âm lịch và giới tính (chuẩn Nam 5 quy Khôn, Nữ 5 quy Cấn).
 */
export function computeCungPhiBatTrach(
  lunarYear: number,
  gender: Gender
): CungPhiResult {
  const digitalRoot = ((lunarYear - 1) % 9) + 1;
  let kua =
    gender === 'nam' ? (11 - digitalRoot) % 9 : (4 + digitalRoot) % 9;
  if (kua === 0) kua = 9;
  if (kua === 5) {
    kua = gender === 'nam' ? 2 : 8;
  }
  return CUNG_PHI_TABLE[kua as 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9];
}

const ELEMENT_COLORS: Record<
  NguHanh,
  { compatible: string; avoid: string; label: string }
> = {
  kim: {
    label: 'Hành Kim',
    compatible: 'Trắng ngà, ghi sáng, ánh kim (tương hợp) · Vàng đất, nâu trầm (Thổ sinh Kim)',
    avoid: 'Đỏ rực, cam chói, hồng đậm (Hỏa khắc Kim)',
  },
  moc: {
    label: 'Hành Mộc',
    compatible: 'Xanh lá trầm, xanh ngọc (tương hợp) · Xanh dương đậm, đen mực (Thủy sinh Mộc)',
    avoid: 'Trắng ánh kim gắt, bạc sáng (Kim khắc Mộc)',
  },
  thuy: {
    label: 'Hành Thủy',
    compatible: 'Xanh chàm, xanh biển đậm, đen mực (tương hợp) · Trắng ngà, ánh kim (Kim sinh Thủy)',
    avoid: 'Vàng đất sậm, nâu gốm đậm (Thổ khắc Thủy)',
  },
  hoa: {
    label: 'Hành Hỏa',
    compatible: 'Đỏ chu sa, cam đất, tím mận (tương hợp) · Xanh lá, xanh ngọc (Mộc sinh Hỏa)',
    avoid: 'Đen tuyền, xanh biển quá sẫm (Thủy khắc Hỏa)',
  },
  tho: {
    label: 'Hành Thổ',
    compatible: 'Vàng đất, nâu trầm, be giấy dó (tương hợp) · Đỏ chu sa, hồng gạch (Hỏa sinh Thổ)',
    avoid: 'Xanh lá đậm thuần sắc (Mộc khắc Thổ)',
  },
};

function describeBirthSeasonAndNapAm(
  lunarMonth: number,
  napAmName: string,
  napAmElement: NguHanh
): { seasonName: string; reading: string } {
  let seasonName: string;
  let seasonElement: NguHanh;
  let seasonAtmosphere: string;

  if (lunarMonth >= 1 && lunarMonth <= 3) {
    seasonName = 'Mùa Xuân (Tháng Giêng – Tháng Ba Âm lịch)';
    seasonElement = 'moc';
    seasonAtmosphere = 'sinh khí Mộc vượng, vạn vật đâm chồi nảy lộc';
  } else if (lunarMonth >= 4 && lunarMonth <= 6) {
    seasonName = 'Mùa Hạ (Tháng Tư – Tháng Sáu Âm lịch)';
    seasonElement = 'hoa';
    seasonAtmosphere = 'khí Hỏa rực rỡ, năng lượng hành động dồi dào';
  } else if (lunarMonth >= 7 && lunarMonth <= 9) {
    seasonName = 'Mùa Thu (Tháng Bảy – Tháng Chín Âm lịch)';
    seasonElement = 'kim';
    seasonAtmosphere = 'khí Kim thu liễm sáng rõ, kỷ cương và chín chắn';
  } else {
    seasonName = 'Mùa Đông (Tháng Mười – Tháng Chạp Âm lịch)';
    seasonElement = 'thuy';
    seasonAtmosphere = 'khí Thủy tàng ẩn sâu lắng, giàu suy tư nội tâm';
  }

  const generates: Record<NguHanh, NguHanh> = {
    kim: 'thuy',
    thuy: 'moc',
    moc: 'hoa',
    hoa: 'tho',
    tho: 'kim',
  };

  let relationNote: string;
  if (seasonElement === napAmElement) {
    relationNote = `Bản Mệnh ${napAmName} sinh đúng mùa đương lệnh (Tỷ Hòa đắc thời), nội lực tự nhiên dồi dào, gặp cơ hội tốt dễ bật lên nhanh chóng; chỉ cần giữ sự khiêm cung để bền vững đường dài.`;
  } else if (generates[seasonElement] === napAmElement) {
    relationNote = `Tiết trời ${seasonName.split(' (')[0].toLowerCase()} tương sinh trực tiếp cho Bản Mệnh ${napAmName}, ví như mầm cây gặp mưa thuận gió hòa — tinh thần dễ sáng suốt và hay gặp quý nhân hỗ trợ đúng lúc.`;
  } else if (generates[napAmElement] === seasonElement) {
    relationNote = `Bản Mệnh ${napAmName} sinh xuất cho khí mùa sinh, cho thấy bạn là người giàu tâm huyết cống hiến, làm việc tận tụy; biết phân bổ lịch nghỉ ngơi đều đặn sẽ giữ được sức bền lâu dài.`;
  } else {
    relationNote = `Bản Mệnh ${napAmName} gặp tiết khí đối lập nhẹ của ${seasonName.split(' (')[0].toLowerCase()}, rèn nên bản lĩnh tự lập vững vàng — thuở đầu chịu khó tích lũy nền tảng thì trung vận trở đi gặt hái thành quả rất chắc chắn.`;
  }

  return {
    seasonName,
    reading: `Sinh vào tháng ${lunarMonth} Âm lịch thuộc ${seasonName} (${seasonAtmosphere}). ${relationNote}`,
  };
}

function getCompatibleAgesSummary(chiIndex: number): {
  business: string;
  marriage: string;
} {
  const tamHopA = DIA_CHI[(chiIndex + 4) % 12];
  const tamHopB = DIA_CHI[(chiIndex + 8) % 12];
  const lucHopMap = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  const lucHop = DIA_CHI[lucHopMap[chiIndex]];
  const selfChi = DIA_CHI[chiIndex];

  return {
    business: `Tuổi ${tamHopA}, tuổi ${tamHopB} (Tam Hợp đồng chí hướng) và tuổi ${lucHop} (Nhị Hợp dễ ăn ý phân công).`,
    marriage: `Tuổi ${lucHop} (Nhị Hợp gắn kết gia đạo), tuổi ${tamHopA}, tuổi ${tamHopB} hoặc người cùng tuổi ${selfChi} biết nhường nhịn nhau.`,
  };
}

export interface ZodiacPersonalProfile {
  solarDate: SolarDate;
  lunarDay: LunarDay;
  lunarFormatted: string;
  gender: Gender;
  /** Địa Chi năm Âm lịch thực tế (đã xử lý đúng ranh giới Tết tháng 1–2 Dương lịch) */
  actualChiIndex: number;
  actualChiName: string;
  actualSlug: string;
  matchesCurrentPage: boolean;
  isEarlyYearBeforeTet: boolean;
  yearCanChi: string;
  yearCanIndex: number;
  napAmName: string;
  napAmElement: NguHanh;
  napAmElementLabel: string;
  cungPhi: CungPhiResult;
  seasonName: string;
  seasonAndNapAmReading: string;
  compatibleAges: {
    business: string;
    marriage: string;
  };
  colors: {
    compatible: string;
    avoid: string;
  };
}

/**
 * Tra cứu hồ sơ cá nhân hóa từ ngày sinh (Dương lịch hoặc Âm lịch) & giới tính
 * đối chiếu với trang Con Giáp đang xem (`currentPageChiIndex`).
 * Xử lý chính xác ranh giới đầu năm Dương lịch (tháng 1 – đầu tháng 2 trước mùng 1 Tết thuộc con giáp năm Âm lịch trước).
 */
export function evaluateZodiacBirthLookup(params: {
  date: SolarDate;
  calendar: CalendarType;
  isLeapMonth?: boolean;
  gender: Gender;
  currentPageChiIndex: number;
}): ZodiacPersonalProfile {
  const { date, calendar, isLeapMonth = false, gender, currentPageChiIndex } =
    params;

  const solarDate: SolarDate =
    calendar === 'lunar'
      ? lunarToSolar({
          year: date.year,
          month: date.month,
          day: date.day,
          isLeapMonth,
        })
      : (() => {
          validateSolarDate(date);
          return date;
        })();

  const lunarDay = solarToLunar(solarDate);
  const actualChiIndex = lunarDay.yearPillar.chiIndex;
  const actualChiName = DIA_CHI[actualChiIndex];
  const actualSlug = CHI_SLUGS_BY_INDEX[actualChiIndex];
  const matchesCurrentPage = actualChiIndex === currentPageChiIndex;
  const isEarlyYearBeforeTet = lunarDay.year < solarDate.year;

  const napAm = getNapAmFromCanChi(
    lunarDay.yearPillar.canIndex,
    lunarDay.yearPillar.chiIndex
  );
  const cungPhi = computeCungPhiBatTrach(lunarDay.year, gender);
  const season = describeBirthSeasonAndNapAm(
    lunarDay.month,
    napAm.name,
    napAm.element
  );
  const compatibleAges = getCompatibleAgesSummary(actualChiIndex);
  const colorInfo = ELEMENT_COLORS[napAm.element];

  return {
    solarDate,
    lunarDay,
    lunarFormatted: formatLunarDate(lunarDay),
    gender,
    actualChiIndex,
    actualChiName,
    actualSlug,
    matchesCurrentPage,
    isEarlyYearBeforeTet,
    yearCanChi: lunarDay.yearPillar.name,
    yearCanIndex: lunarDay.yearPillar.canIndex,
    napAmName: napAm.name,
    napAmElement: napAm.element,
    napAmElementLabel: colorInfo.label,
    cungPhi,
    seasonName: season.seasonName,
    seasonAndNapAmReading: season.reading,
    compatibleAges,
    colors: {
      compatible: colorInfo.compatible,
      avoid: colorInfo.avoid,
    },
  };
}
