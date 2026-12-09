import type { NguHanh, Polarity } from '@/lib/engines/types';
import type { TrigramId } from '@/lib/engines/bat-quai-engine';
import type {
  ClassicalHexagramEntry,
  HexagramAspects,
} from '@/lib/engines/chu-hy-rule';
import zodiacRaw from '@/data/east/zodiac-12.json';
import hexagramsRaw from '@/data/east/hexagrams-64.json';
import compatibilityRaw from '@/data/east/compatibility-east.json';
import starsRaw from '@/data/east/stars-14.json';
import ichingBatch1 from '@/data/east/iching/hexagrams-01-08.json';
import ichingBatch2 from '@/data/east/iching/hexagrams-09-16.json';
import ichingBatch3 from '@/data/east/iching/hexagrams-17-24.json';
import ichingBatch4 from '@/data/east/iching/hexagrams-25-32.json';
import ichingBatch5 from '@/data/east/iching/hexagrams-33-40.json';
import ichingBatch6 from '@/data/east/iching/hexagrams-41-48.json';
import ichingBatch7 from '@/data/east/iching/hexagrams-49-56.json';
import ichingBatch8 from '@/data/east/iching/hexagrams-57-64.json';

export type ContentStatus = 'draft' | 'published';

export interface ZodiacNapAmItem {
  canIndex: number;
  canChi: string;
  napAmName: string;
  element: NguHanh;
  years: number[];
  trait: string;
  advice: string;
}

export interface ZodiacEntry {
  chiIndex: number;
  slug: string;
  chiName: string;
  animalName: string;
  title: string;
  element: NguHanh;
  polarity: Polarity;
  hoursRange: string;
  direction: string;
  sampleYears: number[];
  tamHopSlugs: string[];
  lucHopSlug: string;
  tuongXungSlug: string;
  tuHanhXungSlugs: string[];
  lucHaiSlug: string;
  overview: string;
  temperament: string;
  careerAndCraft: string;
  loveAndFamily: string;
  healthAndWellness: string;
  harmonyAdvice: string;
  fiveNapAm: ZodiacNapAmItem[];
  contentStatus: ContentStatus;
}

/** Lát cắt gọn nhẹ truyền sang Client Component (không mang theo bài luận giải dài) */
export interface ZodiacCardSlice {
  chiIndex: number;
  slug: string;
  chiName: string;
  animalName: string;
  element: NguHanh;
  hoursRange: string;
  direction?: string;
}

export interface HexagramEntry {
  number: number;
  slug: string;
  shortName: string;
  fullName: string;
  tenHan: string;
  upperTrigram: TrigramId;
  upperTrigramLabel: string;
  lowerTrigram: TrigramId;
  lowerTrigramLabel: string;
  bits: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  staticCode: string;
  nuclearNumber: number;
  theme: string;
  summary: string;
  giaiNghiaDoiThuong: string;
  nenLam: string[];
  khongNenLam: string[];
  khiaCanh: HexagramAspects;
  counsel: string;
  caution: string;
  contentStatus: ContentStatus;
}

/** Lát cắt gọn cho trang công cụ Gieo Quẻ phía client (đủ lời khuyên đời thường, nên/kiêng & 4 khía cạnh) */
export interface HexagramToolSlice {
  number: number;
  slug: string;
  shortName: string;
  fullName: string;
  tenHan: string;
  upperTrigramLabel: string;
  lowerTrigramLabel: string;
  theme: string;
  summary: string;
  giaiNghiaDoiThuong: string;
  nenLam: string[];
  khongNenLam: string[];
  khiaCanh: HexagramAspects;
}

export interface EastCompatibilityEntry {
  pairSlug: string;
  indexA: number;
  indexB: number;
  slugA: string;
  slugB: string;
  nameA: string;
  nameB: string;
  relationType: string;
  relationLabel: string;
  elementRelationLabel: string;
  harmonyScore: number;
  summary: string;
  advice: string;
  contentStatus: ContentStatus;
}

export interface Star14Entry {
  id: string;
  slug: string;
  name: string;
  group: 'bac-dau' | 'nam-dau' | 'trung-thien';
  element: NguHanh;
  polarity: Polarity;
  archetype: string;
  summary: string;
  strengths: string;
  caution: string;
  palaceRole: string;
  contentStatus: ContentStatus;
}

const ZODIAC_LIST = zodiacRaw as unknown as readonly ZodiacEntry[];
const HEXAGRAM_LIST = hexagramsRaw as unknown as readonly HexagramEntry[];
const COMPATIBILITY_LIST =
  compatibilityRaw as unknown as readonly EastCompatibilityEntry[];
const STARS_14_LIST = starsRaw as unknown as readonly Star14Entry[];

const CLASSICAL_HEXAGRAM_LIST: readonly ClassicalHexagramEntry[] = [
  ...(ichingBatch1 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch2 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch3 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch4 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch5 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch6 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch7 as unknown as ClassicalHexagramEntry[]),
  ...(ichingBatch8 as unknown as ClassicalHexagramEntry[]),
].sort((a, b) => a.so - b.so);

const CLASSICAL_HEXAGRAM_MAP = new Map<number, ClassicalHexagramEntry>(
  CLASSICAL_HEXAGRAM_LIST.map((item) => [item.so, item])
);

export function filterPublishedParams<
  T extends { contentStatus: ContentStatus },
  R,
>(items: readonly T[], mapFn: (item: T) => R): R[] {
  return items
    .filter((item) => item.contentStatus === 'published')
    .map(mapFn);
}

export function getAllZodiacs(): readonly ZodiacEntry[] {
  return ZODIAC_LIST;
}

export function getZodiacCardSlices(): ZodiacCardSlice[] {
  return ZODIAC_LIST.map((z) => ({
    chiIndex: z.chiIndex,
    slug: z.slug,
    chiName: z.chiName,
    animalName: z.animalName,
    element: z.element,
    hoursRange: z.hoursRange,
    direction: z.direction,
  }));
}

export function getPublishedZodiacParams(): Array<{ slug: string }> {
  return filterPublishedParams(ZODIAC_LIST, (z) => ({ slug: z.slug }));
}

export function getZodiacBySlug(slug: string): ZodiacEntry | undefined {
  return ZODIAC_LIST.find((z) => z.slug === slug);
}

export function getZodiacByChiIndex(chiIndex: number): ZodiacEntry | undefined {
  return ZODIAC_LIST.find((z) => z.chiIndex === chiIndex);
}

export function getAllHexagrams(): readonly HexagramEntry[] {
  return HEXAGRAM_LIST;
}

export function getAllClassicalHexagrams(): readonly ClassicalHexagramEntry[] {
  return CLASSICAL_HEXAGRAM_LIST;
}

export function getClassicalHexagramByNumber(
  number: number
): ClassicalHexagramEntry | undefined {
  return CLASSICAL_HEXAGRAM_MAP.get(number);
}

export function getHexagramToolSlices(): Record<number, HexagramToolSlice> {
  const record: Record<number, HexagramToolSlice> = {};
  for (const h of HEXAGRAM_LIST) {
    record[h.number] = {
      number: h.number,
      slug: h.slug,
      shortName: h.shortName,
      fullName: h.fullName,
      tenHan: h.tenHan,
      upperTrigramLabel: h.upperTrigramLabel,
      lowerTrigramLabel: h.lowerTrigramLabel,
      theme: h.theme,
      summary: h.summary,
      giaiNghiaDoiThuong: h.giaiNghiaDoiThuong,
      nenLam: h.nenLam,
      khongNenLam: h.khongNenLam,
      khiaCanh: h.khiaCanh,
    };
  }
  return record;
}

export function getPublishedHexagramParams(): Array<{ slug: string }> {
  return filterPublishedParams(HEXAGRAM_LIST, (h) => ({ slug: h.slug }));
}

export function getHexagramBySlug(slug: string): HexagramEntry | undefined {
  return HEXAGRAM_LIST.find((h) => h.slug === slug);
}

export function getHexagramByNumber(number: number): HexagramEntry | undefined {
  return HEXAGRAM_LIST.find((h) => h.number === number);
}

export function getAllEastCompatibilities(): readonly EastCompatibilityEntry[] {
  return COMPATIBILITY_LIST;
}

export function getAllStars14(): readonly Star14Entry[] {
  return STARS_14_LIST;
}

export function getPublishedStarParams(): Array<{ slug: string }> {
  return filterPublishedParams(STARS_14_LIST, (s) => ({ slug: s.slug }));
}

export function getStarBySlug(slug: string): Star14Entry | undefined {
  return STARS_14_LIST.find((s) => s.slug === slug);
}

export function getPublishedEastPairParams(): Array<{ pair: string }> {
  return filterPublishedParams(COMPATIBILITY_LIST, (c) => ({
    pair: c.pairSlug,
  }));
}

export function buildCanonicalEastPairSlug(
  slugOne: string,
  slugTwo: string
): string | null {
  const z1 = getZodiacBySlug(slugOne);
  const z2 = getZodiacBySlug(slugTwo);
  if (!z1 || !z2) {
    return null;
  }
  return z1.chiIndex <= z2.chiIndex
    ? `${z1.slug}-${z2.slug}`
    : `${z2.slug}-${z1.slug}`;
}

export type EastPairResolution =
  | { kind: 'not-found' }
  | { kind: 'redirect'; canonicalPairSlug: string }
  | {
      kind: 'ok';
      entry: EastCompatibilityEntry;
      zodiacA: ZodiacEntry;
      zodiacB: ZodiacEntry;
    };

/**
 * Phân tích tham số `[pair]` dạng `[a]-[b]`:
 * - Nếu không khớp hai con giáp hợp lệ: trả `not-found`.
 * - Nếu chỉ số `a > b`: trả `redirect` về bản chuẩn `b-a` (để trang thực hiện 308 permanentRedirect).
 * - Nếu `a <= b`: trả bản ghi hợp tuổi cùng hai con giáp tương ứng.
 */
export function resolveEastPairSlug(rawPair: string): EastPairResolution {
  for (const zA of ZODIAC_LIST) {
    for (const zB of ZODIAC_LIST) {
      if (rawPair === `${zA.slug}-${zB.slug}`) {
        if (zA.chiIndex > zB.chiIndex) {
          return {
            kind: 'redirect',
            canonicalPairSlug: `${zB.slug}-${zA.slug}`,
          };
        }
        const entry = COMPATIBILITY_LIST.find(
          (item) => item.pairSlug === rawPair
        );
        if (!entry) {
          return { kind: 'not-found' };
        }
        return {
          kind: 'ok',
          entry,
          zodiacA: zA,
          zodiacB: zB,
        };
      }
    }
  }
  return { kind: 'not-found' };
}
