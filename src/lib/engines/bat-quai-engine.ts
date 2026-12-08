import type {
  BatQuaiLine,
  BatQuaiResult,
  CoinLineValue,
  NguHanh,
  Polarity,
} from '@/lib/engines/types';

export type TrigramId =
  | 'can'
  | 'doai'
  | 'ly'
  | 'chan'
  | 'ton'
  | 'kham'
  | 'can-nui'
  | 'khon';

export interface TrigramMeta {
  id: TrigramId;
  name: string;
  nature: string;
  imageVi: string;
  element: NguHanh;
  /** Ba hào từ dưới lên trên (hào 1, hào 2, hào 3): 1 = Dương, 0 = Âm */
  bits: readonly [0 | 1, 0 | 1, 0 | 1];
}

export const TRIGRAMS: Record<TrigramId, TrigramMeta> = {
  can: {
    id: 'can',
    name: 'Càn',
    nature: 'Thiên',
    imageVi: 'Trời',
    element: 'kim',
    bits: [1, 1, 1],
  },
  doai: {
    id: 'doai',
    name: 'Đoài',
    nature: 'Trạch',
    imageVi: 'Đầm',
    element: 'kim',
    bits: [1, 1, 0],
  },
  ly: {
    id: 'ly',
    name: 'Ly',
    nature: 'Hỏa',
    imageVi: 'Lửa',
    element: 'hoa',
    bits: [1, 0, 1],
  },
  chan: {
    id: 'chan',
    name: 'Chấn',
    nature: 'Lôi',
    imageVi: 'Sấm',
    element: 'moc',
    bits: [1, 0, 0],
  },
  ton: {
    id: 'ton',
    name: 'Tốn',
    nature: 'Phong',
    imageVi: 'Gió',
    element: 'moc',
    bits: [0, 1, 1],
  },
  kham: {
    id: 'kham',
    name: 'Khảm',
    nature: 'Thủy',
    imageVi: 'Nước',
    element: 'thuy',
    bits: [0, 1, 0],
  },
  'can-nui': {
    id: 'can-nui',
    name: 'Cấn',
    nature: 'Sơn',
    imageVi: 'Núi',
    element: 'tho',
    bits: [0, 0, 1],
  },
  khon: {
    id: 'khon',
    name: 'Khôn',
    nature: 'Địa',
    imageVi: 'Đất',
    element: 'tho',
    bits: [0, 0, 0],
  },
};

export interface KingWenHexagramStructure {
  number: number;
  slug: string;
  shortName: string;
  fullName: string;
  upperTrigram: TrigramId;
  lowerTrigram: TrigramId;
  /** Sáu hào từ hào 1 (đầu mảng) đến hào 6 (cuối mảng): 1 = Dương, 0 = Âm */
  bits: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  /** Mã quẻ tĩnh gồm 6 chữ số '7' (Dương) và '8' (Âm), hào 1 ở đầu chuỗi */
  staticCode: string;
}

interface RawKingWenDef {
  number: number;
  slug: string;
  shortName: string;
  fullName: string;
  upper: TrigramId;
  lower: TrigramId;
}

const RAW_KING_WEN_64: readonly RawKingWenDef[] = [
  { number: 1, slug: '1-thuan-can', shortName: 'Càn', fullName: 'Thuần Càn', upper: 'can', lower: 'can' },
  { number: 2, slug: '2-thuan-khon', shortName: 'Khôn', fullName: 'Thuần Khôn', upper: 'khon', lower: 'khon' },
  { number: 3, slug: '3-thuy-loi-truan', shortName: 'Truân', fullName: 'Thủy Lôi Truân', upper: 'kham', lower: 'chan' },
  { number: 4, slug: '4-son-thuy-mong', shortName: 'Mông', fullName: 'Sơn Thủy Mông', upper: 'can-nui', lower: 'kham' },
  { number: 5, slug: '5-thuy-thien-nhu', shortName: 'Nhu', fullName: 'Thủy Thiên Nhu', upper: 'kham', lower: 'can' },
  { number: 6, slug: '6-thien-thuy-tung', shortName: 'Tụng', fullName: 'Thiên Thủy Tụng', upper: 'can', lower: 'kham' },
  { number: 7, slug: '7-dia-thuy-su', shortName: 'Sư', fullName: 'Địa Thủy Sư', upper: 'khon', lower: 'kham' },
  { number: 8, slug: '8-thuy-dia-ty', shortName: 'Tỷ', fullName: 'Thủy Địa Tỷ', upper: 'kham', lower: 'khon' },
  { number: 9, slug: '9-phong-thien-tieu-suc', shortName: 'Tiểu Súc', fullName: 'Phong Thiên Tiểu Súc', upper: 'ton', lower: 'can' },
  { number: 10, slug: '10-thien-trach-ly', shortName: 'Lý', fullName: 'Thiên Trạch Lý', upper: 'can', lower: 'doai' },
  { number: 11, slug: '11-dia-thien-thai', shortName: 'Thái', fullName: 'Địa Thiên Thái', upper: 'khon', lower: 'can' },
  { number: 12, slug: '12-thien-dia-bi', shortName: 'Bĩ', fullName: 'Thiên Địa Bĩ', upper: 'can', lower: 'khon' },
  { number: 13, slug: '13-thien-hoa-dong-nhan', shortName: 'Đồng Nhân', fullName: 'Thiên Hỏa Đồng Nhân', upper: 'can', lower: 'ly' },
  { number: 14, slug: '14-hoa-thien-dai-huu', shortName: 'Đại Hữu', fullName: 'Hỏa Thiên Đại Hữu', upper: 'ly', lower: 'can' },
  { number: 15, slug: '15-dia-son-khiem', shortName: 'Khiêm', fullName: 'Địa Sơn Khiêm', upper: 'khon', lower: 'can-nui' },
  { number: 16, slug: '16-loi-dia-du', shortName: 'Dự', fullName: 'Lôi Địa Dự', upper: 'chan', lower: 'khon' },
  { number: 17, slug: '17-trach-loi-tuy', shortName: 'Tùy', fullName: 'Trạch Lôi Tùy', upper: 'doai', lower: 'chan' },
  { number: 18, slug: '18-son-phong-co', shortName: 'Cổ', fullName: 'Sơn Phong Cổ', upper: 'can-nui', lower: 'ton' },
  { number: 19, slug: '19-dia-trach-lam', shortName: 'Lâm', fullName: 'Địa Trạch Lâm', upper: 'khon', lower: 'doai' },
  { number: 20, slug: '20-phong-dia-quan', shortName: 'Quán', fullName: 'Phong Địa Quán', upper: 'ton', lower: 'khon' },
  { number: 21, slug: '21-hoa-loi-phe-hap', shortName: 'Phệ Hạp', fullName: 'Hỏa Lôi Phệ Hạp', upper: 'ly', lower: 'chan' },
  { number: 22, slug: '22-son-hoa-bi', shortName: 'Bí', fullName: 'Sơn Hỏa Bí', upper: 'can-nui', lower: 'ly' },
  { number: 23, slug: '23-son-dia-bac', shortName: 'Bác', fullName: 'Sơn Địa Bác', upper: 'can-nui', lower: 'khon' },
  { number: 24, slug: '24-dia-loi-phuc', shortName: 'Phục', fullName: 'Địa Lôi Phục', upper: 'khon', lower: 'chan' },
  { number: 25, slug: '25-thien-loi-vo-vong', shortName: 'Vô Vọng', fullName: 'Thiên Lôi Vô Vọng', upper: 'can', lower: 'chan' },
  { number: 26, slug: '26-son-thien-dai-suc', shortName: 'Đại Súc', fullName: 'Sơn Thiên Đại Súc', upper: 'can-nui', lower: 'can' },
  { number: 27, slug: '27-son-loi-di', shortName: 'Di', fullName: 'Sơn Lôi Di', upper: 'can-nui', lower: 'chan' },
  { number: 28, slug: '28-trach-phong-dai-qua', shortName: 'Đại Quá', fullName: 'Trạch Phong Đại Quá', upper: 'doai', lower: 'ton' },
  { number: 29, slug: '29-thuan-kham', shortName: 'Khảm', fullName: 'Thuần Khảm', upper: 'kham', lower: 'kham' },
  { number: 30, slug: '30-thuan-ly', shortName: 'Ly', fullName: 'Thuần Ly', upper: 'ly', lower: 'ly' },
  { number: 31, slug: '31-trach-son-ham', shortName: 'Hàm', fullName: 'Trạch Sơn Hàm', upper: 'doai', lower: 'can-nui' },
  { number: 32, slug: '32-loi-phong-hang', shortName: 'Hằng', fullName: 'Lôi Phong Hằng', upper: 'chan', lower: 'ton' },
  { number: 33, slug: '33-thien-son-don', shortName: 'Độn', fullName: 'Thiên Sơn Độn', upper: 'can', lower: 'can-nui' },
  { number: 34, slug: '34-loi-thien-dai-trang', shortName: 'Đại Tráng', fullName: 'Lôi Thiên Đại Tráng', upper: 'chan', lower: 'can' },
  { number: 35, slug: '35-hoa-dia-tan', shortName: 'Tấn', fullName: 'Hỏa Địa Tấn', upper: 'ly', lower: 'khon' },
  { number: 36, slug: '36-dia-hoa-minh-di', shortName: 'Minh Di', fullName: 'Địa Hỏa Minh Di', upper: 'khon', lower: 'ly' },
  { number: 37, slug: '37-phong-hoa-gia-nhan', shortName: 'Gia Nhân', fullName: 'Phong Hỏa Gia Nhân', upper: 'ton', lower: 'ly' },
  { number: 38, slug: '38-hoa-trach-khue', shortName: 'Khuê', fullName: 'Hỏa Trạch Khuê', upper: 'ly', lower: 'doai' },
  { number: 39, slug: '39-thuy-son-kien', shortName: 'Kiển', fullName: 'Thủy Sơn Kiển', upper: 'kham', lower: 'can-nui' },
  { number: 40, slug: '40-loi-thuy-giai', shortName: 'Giải', fullName: 'Lôi Thủy Giải', upper: 'chan', lower: 'kham' },
  { number: 41, slug: '41-son-trach-ton', shortName: 'Tổn', fullName: 'Sơn Trạch Tổn', upper: 'can-nui', lower: 'doai' },
  { number: 42, slug: '42-phong-loi-ich', shortName: 'Ích', fullName: 'Phong Lôi Ích', upper: 'ton', lower: 'chan' },
  { number: 43, slug: '43-trach-thien-quai', shortName: 'Quải', fullName: 'Trạch Thiên Quải', upper: 'doai', lower: 'can' },
  { number: 44, slug: '44-thien-phong-cau', shortName: 'Cấu', fullName: 'Thiên Phong Cấu', upper: 'can', lower: 'ton' },
  { number: 45, slug: '45-trach-dia-tuy', shortName: 'Tụy', fullName: 'Trạch Địa Tụy', upper: 'doai', lower: 'khon' },
  { number: 46, slug: '46-dia-phong-thang', shortName: 'Thăng', fullName: 'Địa Phong Thăng', upper: 'khon', lower: 'ton' },
  { number: 47, slug: '47-trach-thuy-khon', shortName: 'Khốn', fullName: 'Trạch Thủy Khốn', upper: 'doai', lower: 'kham' },
  { number: 48, slug: '48-thuy-phong-tinh', shortName: 'Tỉnh', fullName: 'Thủy Phong Tỉnh', upper: 'kham', lower: 'ton' },
  { number: 49, slug: '49-trach-hoa-cach', shortName: 'Cách', fullName: 'Trạch Hỏa Cách', upper: 'doai', lower: 'ly' },
  { number: 50, slug: '50-hoa-phong-dinh', shortName: 'Đỉnh', fullName: 'Hỏa Phong Đỉnh', upper: 'ly', lower: 'ton' },
  { number: 51, slug: '51-thuan-chan', shortName: 'Chấn', fullName: 'Thuần Chấn', upper: 'chan', lower: 'chan' },
  { number: 52, slug: '52-thuan-can-nui', shortName: 'Cấn', fullName: 'Thuần Cấn', upper: 'can-nui', lower: 'can-nui' },
  { number: 53, slug: '53-phong-son-tiem', shortName: 'Tiệm', fullName: 'Phong Sơn Tiệm', upper: 'ton', lower: 'can-nui' },
  { number: 54, slug: '54-loi-trach-quy-muoi', shortName: 'Quy Muội', fullName: 'Lôi Trạch Quy Muội', upper: 'chan', lower: 'doai' },
  { number: 55, slug: '55-loi-hoa-phong', shortName: 'Phong', fullName: 'Lôi Hỏa Phong', upper: 'chan', lower: 'ly' },
  { number: 56, slug: '56-hoa-son-lu', shortName: 'Lữ', fullName: 'Hỏa Sơn Lữ', upper: 'ly', lower: 'can-nui' },
  { number: 57, slug: '57-thuan-ton', shortName: 'Tốn', fullName: 'Thuần Tốn', upper: 'ton', lower: 'ton' },
  { number: 58, slug: '58-thuan-doai', shortName: 'Đoài', fullName: 'Thuần Đoài', upper: 'doai', lower: 'doai' },
  { number: 59, slug: '59-phong-thuy-hoan', shortName: 'Hoán', fullName: 'Phong Thủy Hoán', upper: 'ton', lower: 'kham' },
  { number: 60, slug: '60-thuy-trach-tiet', shortName: 'Tiết', fullName: 'Thủy Trạch Tiết', upper: 'kham', lower: 'doai' },
  { number: 61, slug: '61-phong-trach-trung-phu', shortName: 'Trung Phu', fullName: 'Phong Trạch Trung Phu', upper: 'ton', lower: 'doai' },
  { number: 62, slug: '62-loi-son-tieu-qua', shortName: 'Tiểu Quá', fullName: 'Lôi Sơn Tiểu Quá', upper: 'chan', lower: 'can-nui' },
  { number: 63, slug: '63-thuy-hoa-ky-te', shortName: 'Ký Tế', fullName: 'Thủy Hỏa Ký Tế', upper: 'kham', lower: 'ly' },
  { number: 64, slug: '64-hoa-thuy-vi-te', shortName: 'Vị Tế', fullName: 'Hỏa Thủy Vị Tế', upper: 'ly', lower: 'kham' },
];

function bitsToMask(bits: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1]): number {
  return (
    bits[0] |
    (bits[1] << 1) |
    (bits[2] << 2) |
    (bits[3] << 3) |
    (bits[4] << 4) |
    (bits[5] << 5)
  );
}

export const KING_WEN_HEXAGRAMS: readonly KingWenHexagramStructure[] = Object.freeze(
  RAW_KING_WEN_64.map((def) => {
    const lowerBits = TRIGRAMS[def.lower].bits;
    const upperBits = TRIGRAMS[def.upper].bits;
    const bits: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1] = [
      lowerBits[0],
      lowerBits[1],
      lowerBits[2],
      upperBits[0],
      upperBits[1],
      upperBits[2],
    ];
    const staticCode = bits.map((b) => (b === 1 ? '7' : '8')).join('');

    return Object.freeze({
      number: def.number,
      slug: def.slug,
      shortName: def.shortName,
      fullName: def.fullName,
      upperTrigram: def.upper,
      lowerTrigram: def.lower,
      bits,
      staticCode,
    });
  })
);

const maskToHexagramMap = new Map<number, KingWenHexagramStructure>();
const numberToHexagramMap = new Map<number, KingWenHexagramStructure>();

for (const hex of KING_WEN_HEXAGRAMS) {
  maskToHexagramMap.set(bitsToMask(hex.bits), hex);
  numberToHexagramMap.set(hex.number, hex);
}

export function getHexagramStructureByNumber(
  number: number
): KingWenHexagramStructure {
  const found = numberToHexagramMap.get(number);
  if (!found) {
    throw new RangeError(`Số thứ tự quẻ Văn Vương phải từ 1 đến 64: ${number}`);
  }
  return found;
}

export function getHexagramStructureByBits(
  bits: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1]
): KingWenHexagramStructure {
  const found = maskToHexagramMap.get(bitsToMask(bits));
  if (!found) {
    throw new Error(`Không tìm thấy quẻ ứng với chuỗi nhị phân ${bits.join('')}`);
  }
  return found;
}

export interface CoinTossOutcome {
  /** Giá trị 3 đồng xu: ngửa = 3, sấp = 2 */
  coins: [2 | 3, 2 | 3, 2 | 3];
  /** Tổng điểm 3 đồng xu: 6 (Lão Âm), 7 (Thiếu Dương), 8 (Thiếu Âm), 9 (Lão Dương) */
  value: CoinLineValue;
  polarity: Polarity;
  isMoving: boolean;
}

/**
 * Gieo ba đồng tiền cổ bằng `crypto.getRandomValues` (ngửa = 3, sấp = 2).
 */
export function tossThreeCoins(): CoinTossOutcome {
  if (
    typeof globalThis.crypto === 'undefined' ||
    typeof globalThis.crypto.getRandomValues !== 'function'
  ) {
    throw new Error('Môi trường không hỗ trợ crypto.getRandomValues để gieo quẻ.');
  }

  const randomBytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(randomBytes);

  const c1: 2 | 3 = ((randomBytes[0] >>> 7) & 1) === 1 ? 3 : 2;
  const c2: 2 | 3 = ((randomBytes[1] >>> 7) & 1) === 1 ? 3 : 2;
  const c3: 2 | 3 = ((randomBytes[2] >>> 7) & 1) === 1 ? 3 : 2;

  const sum = (c1 + c2 + c3) as CoinLineValue;
  return {
    coins: [c1, c2, c3],
    value: sum,
    polarity: sum === 7 || sum === 9 ? 'duong' : 'am',
    isMoving: sum === 6 || sum === 9,
  };
}

export function castSingleLine(position: 1 | 2 | 3 | 4 | 5 | 6): BatQuaiLine {
  const outcome = tossThreeCoins();
  return {
    position,
    value: outcome.value,
    polarity: outcome.polarity,
    isMoving: outcome.isMoving,
    coins: outcome.coins,
  };
}

export interface EvaluatedBatQuaiDetail extends BatQuaiResult {
  primary: KingWenHexagramStructure;
  nuclear: KingWenHexagramStructure;
  changed: KingWenHexagramStructure | null;
}

/**
 * Giải mã chuỗi 6 chữ số `code` (hào 1 ở đầu chuỗi, mỗi chữ số 6..9)
 * thành Quẻ Chủ, Quẻ Hỗ (hào 2–4 dưới, hào 3–5 trên) và Quẻ Biến (nếu có hào động 6 hoặc 9).
 */
export function evaluateHexagramCode(
  code: string,
  coinsPerLine?: ReadonlyArray<[2 | 3, 2 | 3, 2 | 3] | undefined>
): EvaluatedBatQuaiDetail {
  if (!/^[6-9]{6}$/.test(code)) {
    throw new RangeError(
      `Mã quẻ "${code}" không hợp lệ: cần đúng 6 chữ số từ 6 đến 9 (hào 1 ở đầu chuỗi).`
    );
  }

  const lines: BatQuaiLine[] = [];
  const primaryBits: Array<0 | 1> = [];
  const changedBits: Array<0 | 1> = [];
  const movingPositions: Array<1 | 2 | 3 | 4 | 5 | 6> = [];

  for (let idx = 0; idx < 6; idx += 1) {
    const pos = (idx + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const val = Number.parseInt(code[idx], 10) as CoinLineValue;
    const isYang = val === 7 || val === 9;
    const isMoving = val === 6 || val === 9;

    const pBit: 0 | 1 = isYang ? 1 : 0;
    const cBit: 0 | 1 = isMoving ? (pBit === 1 ? 0 : 1) : pBit;

    primaryBits.push(pBit);
    changedBits.push(cBit);
    if (isMoving) {
      movingPositions.push(pos);
    }

    lines.push({
      position: pos,
      value: val,
      polarity: isYang ? 'duong' : 'am',
      isMoving,
      coins: coinsPerLine?.[idx],
    });
  }

  const pTuple = primaryBits as [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  const primary = getHexagramStructureByBits(pTuple);

  // Quẻ Hỗ: hào 2, 3, 4 (index 1, 2, 3) làm quái dưới; hào 3, 4, 5 (index 2, 3, 4) làm quái trên
  const nuclearBits: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1] = [
    pTuple[1],
    pTuple[2],
    pTuple[3],
    pTuple[2],
    pTuple[3],
    pTuple[4],
  ];
  const nuclear = getHexagramStructureByBits(nuclearBits);

  const changed =
    movingPositions.length > 0
      ? getHexagramStructureByBits(
          changedBits as [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1]
        )
      : null;

  return {
    code,
    lines: lines as [
      BatQuaiLine,
      BatQuaiLine,
      BatQuaiLine,
      BatQuaiLine,
      BatQuaiLine,
      BatQuaiLine,
    ],
    primaryNumber: primary.number,
    nuclearNumber: nuclear.number,
    changedNumber: changed ? changed.number : null,
    movingPositions,
    primary,
    nuclear,
    changed,
  };
}

/**
 * Gieo nhanh đủ 6 hào từ hào 1 đến hào 6 bằng `crypto.getRandomValues`.
 */
export function castHexagram(): EvaluatedBatQuaiDetail {
  const outcomes = Array.from({ length: 6 }, () => tossThreeCoins());
  const code = outcomes.map((o) => String(o.value)).join('');
  const coinsList = outcomes.map((o) => o.coins);
  return evaluateHexagramCode(code, coinsList);
}
