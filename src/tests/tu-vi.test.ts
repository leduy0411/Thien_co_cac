import { describe, expect, it } from 'vitest';
import { getAllStars14 } from '@/lib/east-data';
import { DIA_CHI, THIEN_CAN } from '@/lib/engines/can-chi';
import {
  DEFAULT_TU_HOA_TABLE,
  computeTuViChart,
  detectTuViPatterns,
  findTuViStarChiIndex,
  getMajorStarBrightnessByChi,
  getNapAmName,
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

  it('cung cấp bảng độ sáng 12 Địa Chi (M/V/Đ/B/H) cho cả 14 Chính Tinh và nhận diện Cách Cục', () => {
    for (const star of getAllStars14()) {
      const table = getMajorStarBrightnessByChi(star.slug);
      expect(table).not.toBeNull();
      expect(table).toHaveLength(12);
    }

    const chart = computeTuViChart({
      date: { year: 2000, month: 2, day: 5 },
      time: { hour: 10, minute: 0 },
      gender: 'nam',
    });
    const patterns = detectTuViPatterns(chart);
    expect(patterns.length).toBeGreaterThanOrEqual(5);
    expect(patterns.some((p) => p.matched)).toBe(true);
  });

  it('tra đúng toàn bộ 60 Hoa Giáp (30 cặp) Lục Thập Hoa Giáp Nạp Âm cổ điển', () => {
    const EXPECTED_60_HOA_GIAP: ReadonlyArray<readonly [string, string]> = [
      ['Giáp Tý', 'Hải Trung Kim'],
      ['Ất Sửu', 'Hải Trung Kim'],
      ['Bính Dần', 'Lư Trung Hỏa'],
      ['Đinh Mão', 'Lư Trung Hỏa'],
      ['Mậu Thìn', 'Đại Lâm Mộc'],
      ['Kỷ Tỵ', 'Đại Lâm Mộc'],
      ['Canh Ngọ', 'Lộ Bàng Thổ'],
      ['Tân Mùi', 'Lộ Bàng Thổ'],
      ['Nhâm Thân', 'Kiếm Phong Kim'],
      ['Quý Dậu', 'Kiếm Phong Kim'],
      ['Giáp Tuất', 'Sơn Đầu Hỏa'],
      ['Ất Hợi', 'Sơn Đầu Hỏa'],
      ['Bính Tý', 'Giản Hạ Thủy'],
      ['Đinh Sửu', 'Giản Hạ Thủy'],
      ['Mậu Dần', 'Thành Đầu Thổ'],
      ['Kỷ Mão', 'Thành Đầu Thổ'],
      ['Canh Thìn', 'Bạch Lạp Kim'],
      ['Tân Tỵ', 'Bạch Lạp Kim'],
      ['Nhâm Ngọ', 'Dương Liễu Mộc'],
      ['Quý Mùi', 'Dương Liễu Mộc'],
      ['Giáp Thân', 'Tuyền Trung Thủy'],
      ['Ất Dậu', 'Tuyền Trung Thủy'],
      ['Bính Tuất', 'Ốc Thượng Thổ'],
      ['Đinh Hợi', 'Ốc Thượng Thổ'],
      ['Mậu Tý', 'Tích Lịch Hỏa'],
      ['Kỷ Sửu', 'Tích Lịch Hỏa'],
      ['Canh Dần', 'Tùng Bách Mộc'],
      ['Tân Mão', 'Tùng Bách Mộc'],
      ['Nhâm Thìn', 'Trường Lưu Thủy'],
      ['Quý Tỵ', 'Trường Lưu Thủy'],
      ['Giáp Ngọ', 'Sa Trung Kim'],
      ['Ất Mùi', 'Sa Trung Kim'],
      ['Bính Thân', 'Sơn Hạ Hỏa'],
      ['Đinh Dậu', 'Sơn Hạ Hỏa'],
      ['Mậu Tuất', 'Bình Địa Mộc'],
      ['Kỷ Hợi', 'Bình Địa Mộc'],
      ['Canh Tý', 'Bích Thượng Thổ'],
      ['Tân Sửu', 'Bích Thượng Thổ'],
      ['Nhâm Dần', 'Kim Bạch Kim'],
      ['Quý Mão', 'Kim Bạch Kim'],
      ['Giáp Thìn', 'Phú Đăng Hỏa'],
      ['Ất Tỵ', 'Phú Đăng Hỏa'],
      ['Bính Ngọ', 'Thiên Hà Thủy'],
      ['Đinh Mùi', 'Thiên Hà Thủy'],
      ['Mậu Thân', 'Đại Trạch Thổ'],
      ['Kỷ Dậu', 'Đại Trạch Thổ'],
      ['Canh Tuất', 'Thoa Xuyến Kim'],
      ['Tân Hợi', 'Thoa Xuyến Kim'],
      ['Nhâm Tý', 'Tang Đố Mộc'],
      ['Quý Sửu', 'Tang Đố Mộc'],
      ['Giáp Dần', 'Đại Khê Thủy'],
      ['Ất Mão', 'Đại Khê Thủy'],
      ['Bính Thìn', 'Sa Trung Thổ'],
      ['Đinh Tỵ', 'Sa Trung Thổ'],
      ['Mậu Ngọ', 'Thiên Thượng Hỏa'],
      ['Kỷ Mùi', 'Thiên Thượng Hỏa'],
      ['Canh Thân', 'Thạch Lựu Mộc'],
      ['Tân Dậu', 'Thạch Lựu Mộc'],
      ['Nhâm Tuất', 'Đại Hải Thủy'],
      ['Quý Hợi', 'Đại Hải Thủy'],
    ];

    expect(EXPECTED_60_HOA_GIAP).toHaveLength(60);

    for (const [canChiLabel, expectedNapAm] of EXPECTED_60_HOA_GIAP) {
      const [canStr, chiStr] = canChiLabel.split(' ');
      const canIdx = THIEN_CAN.indexOf(canStr as (typeof THIEN_CAN)[number]);
      const chiIdx = DIA_CHI.indexOf(chiStr as (typeof DIA_CHI)[number]);
      expect(canIdx).toBeGreaterThanOrEqual(0);
      expect(chiIdx).toBeGreaterThanOrEqual(0);
      expect(getNapAmName(canIdx, chiIdx), `Sai Nạp Âm tại ${canChiLabel}`).toBe(
        expectedNapAm
      );
    }
  });

  it('Bản Mệnh lá số Tử Vi luôn lấy Nạp Âm của Can Chi năm sinh (Giáp Thân 2004 -> Tuyền Trung Thủy, Quý Dậu 1993 -> Kiếm Phong Kim)', () => {
    const giapThan2004 = computeTuViChart({
      date: { year: 2004, month: 6, day: 15 },
      time: { hour: 8, minute: 0 },
      gender: 'nam',
    });
    expect(giapThan2004.lunarDay.yearPillar.name).toBe('Giáp Thân');
    expect(giapThan2004.menhElementName).toBe('Tuyền Trung Thủy');

    const quyDau1993 = computeTuViChart({
      date: { year: 1993, month: 8, day: 20 },
      time: { hour: 14, minute: 0 },
      gender: 'nu',
    });
    expect(quyDau1993.lunarDay.yearPillar.name).toBe('Quý Dậu');
    expect(quyDau1993.menhElementName).toBe('Kiếm Phong Kim');
  });
});
