import { describe, expect, it } from 'vitest';
import { getAllStars14 } from '@/lib/east-data';
import {
  DEFAULT_TU_HOA_TABLE,
  computeTuViChart,
  findTuViStarChiIndex,
} from '@/lib/engines/tu-vi-engine';

describe('Engine Tử Vi Đẩu Số & 14 Chính Tinh (tu-vi-engine.ts)', () => {
  it('stars-14.json đủ 14 chính tinh không trùng id/slug và đặt contentStatus = published', () => {
    const stars = getAllStars14();
    expect(stars).toHaveLength(14);
    const ids = new Set(stars.map((s) => s.id));
    expect(ids.size).toBe(14);
    for (const s of stars) {
      expect(s.contentStatus).toBe('published');
    }
  });

  it('an đủ 12 cung, đủ 14 chính tinh, 1 cung Thân và Đại Hạn thuận/nghịch theo âm dương nam nữ', () => {
    // 2000-02-05 (Canh Thìn = Dương Kim, mùng 1 tháng Giêng năm 2000)
    const maleYang = computeTuViChart({
      date: { year: 2000, month: 2, day: 5 },
      time: { hour: 10, minute: 0 },
      gender: 'nam',
    });

    expect(maleYang.palaces).toHaveLength(12);
    expect(maleYang.direction).toBe('thuan');
    expect(maleYang.lunarDay.yearPillar.name).toBe('Canh Thìn');
    expect(maleYang.palaces.filter((p) => p.isThan)).toHaveLength(1);

    const allMajorIds = maleYang.palaces.flatMap((p) =>
      p.majorStars.map((s) => s.id)
    );
    expect(allMajorIds).toHaveLength(14);
    expect(new Set(allMajorIds).size).toBe(14);

    // Nữ năm Dương -> Đại Hạn đi nghịch
    const femaleYang = computeTuViChart({
      date: { year: 2000, month: 2, day: 5 },
      time: { hour: 10, minute: 0 },
      gender: 'nu',
    });
    expect(femaleYang.direction).toBe('nghich');
  });

  it('cấu hình Tứ Hóa qua TuViOptions thay đổi sao hóa thay vì hard-code', () => {
    const customChart = computeTuViChart(
      {
        date: { year: 2000, month: 2, day: 5 },
        time: { hour: 10, minute: 0 },
        gender: 'nam',
      },
      {
        tuHoaTable: {
          ...DEFAULT_TU_HOA_TABLE,
          // Năm Canh (canIndex = 6): đổi Hóa Khoa sang Thiên Đồng
          6: {
            loc: 'thai-duong',
            quyen: 'vu-khuc',
            khoa: 'thien-dong',
            ky: 'thai-am',
          },
        },
      }
    );

    const khoaStar = customChart.palaces
      .flatMap((p) => [...p.majorStars, ...p.minorStars])
      .find((s) => s.tuHoa === 'khoa');
    expect(khoaStar?.id).toBe('thien-dong');
  });

  it('ghi chú rõ khi sinh giữa khoảng Lập Xuân và mùng 1 Tết (2024-02-05 sau Lập Xuân nhưng trước Tết Giáp Thìn)', () => {
    const betweenChart = computeTuViChart({
      date: { year: 2024, month: 2, day: 5 },
      time: { hour: 12, minute: 0 },
      gender: 'nam',
    });

    expect(betweenChart.betweenLapXuanAndTet).toBe(true);
    expect(betweenChart.lunarDay.yearPillar.name).toBe('Quý Mão');
    expect(betweenChart.notes.length).toBeGreaterThan(0);
  });

  it('an sao Tử Vi đúng quy tắc Cục 2..6 cho ngày mùng 1 Âm lịch', () => {
    // Mùng 1: Thủy 2->Sửu(1), Mộc 3->Thìn(4), Kim 4->Hợi(11), Thổ 5->Ngọ(6), Hỏa 6->Dậu(9)
    expect(findTuViStarChiIndex(2, 1)).toBe(1);
    expect(findTuViStarChiIndex(3, 1)).toBe(4);
    expect(findTuViStarChiIndex(4, 1)).toBe(11);
    expect(findTuViStarChiIndex(5, 1)).toBe(6);
    expect(findTuViStarChiIndex(6, 1)).toBe(9);
  });
});
