import { describe, expect, it } from 'vitest';
import { CHI_ELEMENTS, DIA_CHI } from '@/lib/engines/can-chi';
import {
  KING_WEN_HEXAGRAMS,
  evaluateHexagramCode,
} from '@/lib/engines/bat-quai-engine';
import {
  filterPublishedParams,
  getAllEastCompatibilities,
  getAllHexagrams,
  getAllZodiacs,
  resolveEastPairSlug,
  type ContentStatus,
} from '@/lib/east-data';

describe('Kiểm thực cấu trúc dữ liệu Phương Đông (zodiac-12, hexagrams-64, compatibility-east)', () => {
  it('zodiac-12.json đủ 12 Địa Chi theo thứ tự 0..11, khớp Ngũ Hành và đặt contentStatus = published', () => {
    const zodiacs = getAllZodiacs();
    expect(zodiacs).toHaveLength(12);

    const slugs = new Set<string>();
    for (let i = 0; i < 12; i += 1) {
      const z = zodiacs[i];
      expect(z.chiIndex).toBe(i);
      expect(z.chiName).toBe(DIA_CHI[i]);
      expect(z.element).toBe(CHI_ELEMENTS[i]);
      expect(z.overview.length).toBeGreaterThan(30);
      expect(z.contentStatus).toBe('published');
      slugs.add(z.slug);
    }
    expect(slugs.size).toBe(12);
  });

  it('hexagrams-64.json khớp tuyệt đối cấu trúc 64 quẻ Văn Vương và Quẻ Hỗ từ bat-quai-engine', () => {
    const hexagrams = getAllHexagrams();
    expect(hexagrams).toHaveLength(64);

    for (let i = 0; i < 64; i += 1) {
      const item = hexagrams[i];
      const engineStruct = KING_WEN_HEXAGRAMS[i];
      const evaluated = evaluateHexagramCode(engineStruct.staticCode);

      expect(item.number).toBe(engineStruct.number);
      expect(item.slug).toBe(engineStruct.slug);
      expect(item.shortName).toBe(engineStruct.shortName);
      expect(item.fullName).toBe(engineStruct.fullName);
      expect(item.upperTrigram).toBe(engineStruct.upperTrigram);
      expect(item.lowerTrigram).toBe(engineStruct.lowerTrigram);
      expect(item.bits).toEqual([...engineStruct.bits]);
      expect(item.staticCode).toBe(engineStruct.staticCode);
      expect(item.nuclearNumber).toBe(evaluated.nuclearNumber);
      expect(item.summary.length).toBeGreaterThan(30);
      expect(item.contentStatus).toBe('published');
    }
  });

  it('compatibility-east.json chứa đúng 78 cặp a <= b và resolveEastPairSlug xử lý chuyển hướng 308 cho b-a', () => {
    const pairs = getAllEastCompatibilities();
    expect(pairs).toHaveLength(78);

    for (const p of pairs) {
      expect(p.indexA).toBeLessThanOrEqual(p.indexB);
      expect(p.pairSlug).toBe(`${p.slugA}-${p.slugB}`);
      expect(p.contentStatus).toBe('draft');
    }

    const canonical = resolveEastPairSlug('ty-suu');
    expect(canonical.kind).toBe('ok');

    const reversed = resolveEastPairSlug('suu-ty');
    expect(reversed).toEqual({
      kind: 'redirect',
      canonicalPairSlug: 'ty-suu',
    });

    const invalid = resolveEastPairSlug('khong-ton-tai');
    expect(invalid).toEqual({ kind: 'not-found' });
  });

  it('filterPublishedParams chỉ sinh tham số SSG cho các mục đã chuyển sang published', () => {
    const sample: Array<{ slug: string; contentStatus: ContentStatus }> = [
      { slug: 'ty', contentStatus: 'draft' },
      { slug: 'suu', contentStatus: 'published' },
      { slug: 'dan', contentStatus: 'published' },
    ];

    const publishedOnly = filterPublishedParams(sample, (x) => ({ slug: x.slug }));
    expect(publishedOnly).toEqual([{ slug: 'suu' }, { slug: 'dan' }]);
  });
});
