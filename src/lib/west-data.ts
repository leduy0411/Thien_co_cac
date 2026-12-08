import type { PlanetId, ZodiacSignId } from '@/lib/engines/types';
import type { ContentStatus } from '@/lib/east-data';
import placesRaw from '@/data/places.json';
import signsRaw from '@/data/west/signs-12.json';
import compatRaw from '@/data/west/compatibility-west.json';

export interface PlaceEntry {
  id: string;
  name: string;
  lat: number;
  lon: number;
  tz: string;
}

export type WestElement = 'fire' | 'earth' | 'air' | 'water';
export type WestModality = 'cardinal' | 'fixed' | 'mutable';

export interface Sign12Entry {
  index: number;
  id: ZodiacSignId;
  slug: ZodiacSignId;
  nameVi: string;
  nameLatin: string;
  degreeStart: number;
  degreeEnd: number;
  element: WestElement;
  modality: WestModality;
  rulerPlanetId: PlanetId;
  dateRangeLabel: string;
  summary: string;
  strengths: string;
  caution: string;
  contentStatus: ContentStatus;
}

export interface SignCardSlice {
  index: number;
  id: ZodiacSignId;
  slug: ZodiacSignId;
  nameVi: string;
  nameLatin: string;
  element: WestElement;
  dateRangeLabel: string;
}

export interface WestCompatibilityEntry {
  pairSlug: string;
  indexA: number;
  indexB: number;
  slugA: ZodiacSignId;
  slugB: ZodiacSignId;
  nameA: string;
  nameB: string;
  aspectLabel: string;
  elementsLabel: string;
  harmonyScore: number;
  summary: string;
  advice: string;
  contentStatus: ContentStatus;
}

const PLACES_LIST = placesRaw as readonly PlaceEntry[];
const SIGNS_LIST = signsRaw as unknown as readonly Sign12Entry[];
const COMPAT_LIST = compatRaw as unknown as readonly WestCompatibilityEntry[];

export function getAllPlaces(): readonly PlaceEntry[] {
  return PLACES_LIST;
}

export function getPlaceById(id: string | undefined): PlaceEntry | undefined {
  if (!id) return undefined;
  return PLACES_LIST.find((p) => p.id === id);
}

export function getAllSigns(): readonly Sign12Entry[] {
  return SIGNS_LIST;
}

export function getSignCardSlices(): SignCardSlice[] {
  return SIGNS_LIST.map((s) => ({
    index: s.index,
    id: s.id,
    slug: s.slug,
    nameVi: s.nameVi,
    nameLatin: s.nameLatin,
    element: s.element,
    dateRangeLabel: s.dateRangeLabel,
  }));
}

export function getPublishedSignParams(): Array<{ slug: string }> {
  return SIGNS_LIST.filter((s) => s.contentStatus === 'published').map((s) => ({
    slug: s.slug,
  }));
}

export function getSignBySlug(slug: string): Sign12Entry | undefined {
  return SIGNS_LIST.find((s) => s.slug === slug);
}

export function getAllWestCompatibilities(): readonly WestCompatibilityEntry[] {
  return COMPAT_LIST;
}

export function getPublishedWestPairParams(): Array<{ pair: string }> {
  return COMPAT_LIST.filter((c) => c.contentStatus === 'published').map(
    (c) => ({ pair: c.pairSlug })
  );
}

export function buildCanonicalWestPairSlug(
  slugOne: ZodiacSignId,
  slugTwo: ZodiacSignId
): string | null {
  const s1 = getSignBySlug(slugOne);
  const s2 = getSignBySlug(slugTwo);
  if (!s1 || !s2) return null;
  return s1.index <= s2.index
    ? `${s1.slug}-${s2.slug}`
    : `${s2.slug}-${s1.slug}`;
}

export type WestPairResolution =
  | { kind: 'not-found' }
  | { kind: 'redirect'; canonicalPairSlug: string }
  | {
      kind: 'ok';
      entry: WestCompatibilityEntry;
      signA: Sign12Entry;
      signB: Sign12Entry;
    };

export function resolveWestPairSlug(rawPair: string): WestPairResolution {
  for (const sA of SIGNS_LIST) {
    for (const sB of SIGNS_LIST) {
      if (rawPair === `${sA.slug}-${sB.slug}`) {
        if (sA.index > sB.index) {
          return {
            kind: 'redirect',
            canonicalPairSlug: `${sB.slug}-${sA.slug}`,
          };
        }
        const entry = COMPAT_LIST.find((c) => c.pairSlug === rawPair);
        if (!entry) return { kind: 'not-found' };
        return { kind: 'ok', entry, signA: sA, signB: sB };
      }
    }
  }
  return { kind: 'not-found' };
}
