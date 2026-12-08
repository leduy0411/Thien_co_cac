import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HEXAGRAM_CODE_GOLDEN_CASES,
  NUCLEAR_HEXAGRAM_GOLDEN_CASES,
} from '@/tests/fixtures/bat-quai-golden';
import {
  KING_WEN_HEXAGRAMS,
  evaluateHexagramCode,
  getHexagramStructureByNumber,
  tossThreeCoins,
} from '@/lib/engines/bat-quai-engine';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Fixture Bát Quái & Kinh Dịch 64 Quẻ (Mục 5)', () => {
  describe('Mã 6 hào (hào 1 ở đầu chuỗi) khớp số thứ tự Văn Vương', () => {
    for (const tc of HEXAGRAM_CODE_GOLDEN_CASES) {
      it(`${tc.code} -> Quẻ ${tc.expectedNumber} (${tc.expectedShortName})`, () => {
        const res = evaluateHexagramCode(tc.code);
        expect(res.primaryNumber).toBe(tc.expectedNumber);
        expect(res.primary.shortName).toBe(tc.expectedShortName);
        expect(res.changed).toBeNull();
        expect(res.changedNumber).toBeNull();
      });
    }
  });

  describe('Quẻ Hỗ (hào 2–4 làm quái dưới, hào 3–5 làm quái trên)', () => {
    for (const tc of NUCLEAR_HEXAGRAM_GOLDEN_CASES) {
      it(`Hỗ của quẻ ${tc.primaryNumber} là quẻ ${tc.expectedNuclearNumber}`, () => {
        const primary = getHexagramStructureByNumber(tc.primaryNumber);
        const evaluated = evaluateHexagramCode(primary.staticCode);
        expect(evaluated.nuclearNumber).toBe(tc.expectedNuclearNumber);
      });
    }
  });

  describe('Quẻ Biến (hào động 6 và 9)', () => {
    it('999999 có quẻ chủ 1 (Càn) và quẻ biến 2 (Khôn)', () => {
      const res = evaluateHexagramCode('999999');
      expect(res.primaryNumber).toBe(1);
      expect(res.changedNumber).toBe(2);
      expect(res.changed?.number).toBe(2);
      expect(res.movingPositions).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it('666666 có quẻ chủ 2 (Khôn) và quẻ biến 1 (Càn)', () => {
      const res = evaluateHexagramCode('666666');
      expect(res.primaryNumber).toBe(2);
      expect(res.changedNumber).toBe(1);
      expect(res.changed?.number).toBe(1);
    });

    it('không có hào động (chỉ gồm 7 và 8) thì changed = null', () => {
      const res = evaluateHexagramCode('787878');
      expect(res.movingPositions).toEqual([]);
      expect(res.changed).toBeNull();
      expect(res.changedNumber).toBeNull();
    });
  });

  describe('Bảng 64 quẻ theo trật tự King Wen', () => {
    it('đủ 64 quẻ đánh số 1..64, 64 mã tĩnh và 64 slug duy nhất không trùng', () => {
      expect(KING_WEN_HEXAGRAMS).toHaveLength(64);

      const numbers = new Set<number>();
      const staticCodes = new Set<string>();
      const slugs = new Set<string>();

      for (let i = 0; i < 64; i += 1) {
        const hex = KING_WEN_HEXAGRAMS[i];
        expect(hex.number).toBe(i + 1);
        numbers.add(hex.number);
        staticCodes.add(hex.staticCode);
        slugs.add(hex.slug);
      }

      expect(numbers.size).toBe(64);
      expect(staticCodes.size).toBe(64);
      expect(slugs.size).toBe(64);
    });

    it('thỏa mãn định luật đối xứng cặp Tông quái / Thác quái của Văn Vương cho cả 32 cặp', () => {
      for (let pairIdx = 0; pairIdx < 32; pairIdx += 1) {
        const odd = KING_WEN_HEXAGRAMS[pairIdx * 2];
        const even = KING_WEN_HEXAGRAMS[pairIdx * 2 + 1];

        const reversedOdd = [...odd.bits].reverse();
        const isPalindrome = odd.bits.every((b, idx) => b === reversedOdd[idx]);

        if (isPalindrome) {
          // Quẻ đối xứng gương thì cặp kế là Thác quái (đảo âm dương cả 6 hào)
          const complemented = odd.bits.map((b) => (b === 1 ? 0 : 1));
          expect([...even.bits]).toEqual(complemented);
        } else {
          // Quẻ không đối xứng gương thì cặp kế là Tông quái (lật ngược trên dưới)
          expect([...even.bits]).toEqual(reversedOdd);
        }
      }
    });
  });

  describe('Phân bố xác suất 100.000 lần gieo với nguồn xác định mock crypto.getRandomValues', () => {
    it('tần suất 6 / 7 / 8 / 9 lệch không quá 1,5 điểm phần trăm so với 12,5% / 37,5% / 37,5% / 12,5%', () => {
      // Bộ sinh số giả ngẫu nhiên xác định Mulberry32 (seed cố định)
      let state = 0x20261208 >>> 0;
      const nextUint32 = (): number => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return (t ^ (t >>> 14)) >>> 0;
      };

      vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(
        <T extends ArrayBufferView | null>(array: T): T => {
          if (!array) {
            return array;
          }
          const view = new Uint8Array(
            array.buffer,
            array.byteOffset,
            array.byteLength
          );
          for (let i = 0; i < view.length; i += 1) {
            view[i] = (nextUint32() >>> 24) & 0xff;
          }
          return array;
        }
      );

      const totalTrials = 100_000;
      const counts: Record<6 | 7 | 8 | 9, number> = {
        6: 0,
        7: 0,
        8: 0,
        9: 0,
      };

      for (let i = 0; i < totalTrials; i += 1) {
        const outcome = tossThreeCoins();
        counts[outcome.value] += 1;
      }

      const pct6 = (counts[6] / totalTrials) * 100;
      const pct7 = (counts[7] / totalTrials) * 100;
      const pct8 = (counts[8] / totalTrials) * 100;
      const pct9 = (counts[9] / totalTrials) * 100;

      expect(Math.abs(pct6 - 12.5)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(pct7 - 37.5)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(pct8 - 37.5)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(pct9 - 12.5)).toBeLessThanOrEqual(1.5);
    });
  });
});
