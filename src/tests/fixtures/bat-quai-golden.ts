export interface HexagramCodeGoldenCase {
  code: string;
  expectedNumber: number;
  expectedShortName: string;
}

export interface NuclearHexagramGoldenCase {
  primaryNumber: number;
  expectedNuclearNumber: number;
}

export const HEXAGRAM_CODE_GOLDEN_CASES: readonly HexagramCodeGoldenCase[] = [
  { code: '777777', expectedNumber: 1, expectedShortName: 'Càn' },
  { code: '888888', expectedNumber: 2, expectedShortName: 'Khôn' },
  { code: '788878', expectedNumber: 3, expectedShortName: 'Truân' },
  { code: '777888', expectedNumber: 11, expectedShortName: 'Thái' },
  { code: '888777', expectedNumber: 12, expectedShortName: 'Bĩ' },
  { code: '878878', expectedNumber: 29, expectedShortName: 'Khảm' },
  { code: '787787', expectedNumber: 30, expectedShortName: 'Ly' },
  { code: '787878', expectedNumber: 63, expectedShortName: 'Ký Tế' },
  { code: '878787', expectedNumber: 64, expectedShortName: 'Vị Tế' },
];

export const NUCLEAR_HEXAGRAM_GOLDEN_CASES: readonly NuclearHexagramGoldenCase[] = [
  { primaryNumber: 63, expectedNuclearNumber: 64 },
  { primaryNumber: 1, expectedNuclearNumber: 1 },
  { primaryNumber: 2, expectedNuclearNumber: 2 },
];
